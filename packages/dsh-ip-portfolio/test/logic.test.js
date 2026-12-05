import test from 'node:test'
import assert from 'node:assert/strict'
import { addAsset, checkPortfolio, normalizePortfolio, reportPortfolio } from '../lib/logic.js'

const AS_OF = '2026-01-01T00:00:00.000Z'

function asset(overrides = {}) {
  return {
    id: 'ip-1',
    type: 'patent',
    title: 'A sensor',
    owner: 'Acme',
    jurisdiction: 'CN',
    filedAt: '2020-01-01',
    grantedAt: '2022-01-01',
    renewalAt: '2030-01-01',
    status: 'active',
    ...overrides,
  }
}

test('addAsset normalizes fields, defaults status, and does not mutate the input', () => {
  const original = { assets: [] }
  const assets = addAsset(original, {
    type: ' Patent ',
    title: '  A sensor  ',
    owner: '  Acme  ',
    jurisdiction: ' CN ',
    renewalAt: ' 2030-01-01 ',
  })
  assert.equal(original.assets.length, 0)
  assert.equal(assets.length, 1)
  assert.match(assets[0].id, /^ip-[a-z0-9]+$/)
  assert.equal(assets[0].type, 'patent')
  assert.equal(assets[0].title, 'A sensor')
  assert.equal(assets[0].status, 'active')
  assert.equal(assets[0].renewalAt, '2030-01-01')
})

test('addAsset keeps explicit ids, suffixes duplicates, and rejects invalid input', () => {
  const first = addAsset([], asset({ id: 'p-1', title: 'First' }))
  const second = addAsset({ assets: first }, asset({ id: 'p-1', title: 'Second' }))
  assert.equal(second.length, 2)
  assert.equal(second[1].id, 'p-1-2')
  assert.equal(addAsset([], null).length, 0)
  assert.equal(addAsset([], { type: 'patent' }).length, 0)
  assert.equal(addAsset([], { type: 'design', title: 'x' }).length, 0)
  assert.equal(addAsset([], { type: 'patent', title: 'x', status: 'lost' }).length, 0)
})

test('checkPortfolio reports missing fields and invalid types', () => {
  const result = checkPortfolio({
    assets: [{ id: 'broken', type: 'design', title: '', status: 'active' }],
  }, { asOf: AS_OF })
  const kinds = result.findings.map((finding) => finding.kind)
  assert.equal(kinds.includes('invalid-type'), true)
  assert.equal(kinds.includes('missing-field'), true)
  assert.equal(result.summary.high >= 2, true)
  assert.equal(result.summary.missingFields >= 1, true)
})

test('checkPortfolio flags expired and renewal-due assets relative to asOf', () => {
  const result = checkPortfolio({
    assets: [
      asset({ id: 'old', renewalAt: '2025-12-01' }),
      asset({ id: 'soon', renewalAt: '2026-02-01' }),
      asset({ id: 'later', renewalAt: '2026-06-01' }),
    ],
  }, { asOf: AS_OF, windowDays: 90 })
  const expired = result.findings.find((finding) => finding.assetId === 'old' && finding.kind === 'expired')
  const due = result.findings.find((finding) => finding.assetId === 'soon' && finding.kind === 'renewal-due')
  assert.equal(expired.daysLeft, -31)
  assert.equal(due.daysLeft, 31)
  assert.equal(result.findings.some((finding) => finding.assetId === 'later' && finding.kind === 'expired'), false)
  assert.equal(result.summary.expired, 1)
  assert.equal(result.summary.renewalDue, 1)
})

test('checkPortfolio flags date-order problems', () => {
  const result = checkPortfolio({
    assets: [
      asset({ id: 'bad-grant', filedAt: '2024-01-01', grantedAt: '2023-01-01', renewalAt: '2030-01-01' }),
      asset({ id: 'bad-renewal', filedAt: '2024-01-01', grantedAt: '2025-01-01', renewalAt: '2024-06-01' }),
    ],
  }, { asOf: AS_OF })
  assert.equal(result.findings.some((finding) => finding.assetId === 'bad-grant' && finding.kind === 'date-order'), true)
  assert.equal(result.findings.some((finding) => finding.assetId === 'bad-renewal' && finding.kind === 'date-order'), true)
})

test('checkPortfolio flags a missing renewal date only for active patents and trademarks', () => {
  const result = checkPortfolio({
    assets: [
      asset({ id: 'patent', renewalAt: undefined }),
      asset({ id: 'copyright', type: 'copyright', renewalAt: undefined }),
      asset({ id: 'expired', status: 'expired', renewalAt: undefined }),
    ],
  }, { asOf: AS_OF })
  const missing = result.findings.filter((finding) => finding.kind === 'missing-renewal')
  assert.deepEqual(missing.map((finding) => finding.assetId), ['patent'])
})

test('checkPortfolio handles malformed portfolios and invalid dates without throwing', () => {
  assert.equal(checkPortfolio(null, { asOf: AS_OF }).summary.assets, 0)
  assert.equal(checkPortfolio({ assets: 'nope' }, { asOf: AS_OF }).summary.assets, 0)
  const result = checkPortfolio({
    assets: [asset({ filedAt: 'not-a-date', grantedAt: '' })],
  }, { asOf: AS_OF })
  assert.equal(result.findings.some((finding) => finding.kind === 'invalid-date'), true)
  assert.equal(normalizePortfolio([asset(), null]).assets.length, 1)
})

test('reportPortfolio renders a Markdown table, escaped cells, and findings', () => {
  const report = reportPortfolio({
    assets: [asset({ id: 'p|1', title: 'A | B', renewalAt: '2025-12-01' })],
  }, { asOf: AS_OF })
  assert.equal(report.format, 'markdown')
  assert.equal(report.rows, 1)
  assert.match(report.content, /^# IP portfolio/)
  assert.match(report.content, /A \\\| B/)
  assert.match(report.content, /\[HIGH\]/)
  assert.match(report.content, /expired/)
})

test('reportPortfolio renders CSV with escaping and a stable header', () => {
  const report = reportPortfolio({
    assets: [asset({ id: 'p-1', title: 'Acme, Inc. "Sensor"' })],
  }, { asOf: AS_OF, format: 'csv' })
  const lines = report.content.trimEnd().split('\n')
  assert.equal(report.format, 'csv')
  assert.equal(lines[0], 'id,type,title,owner,jurisdiction,filedAt,grantedAt,renewalAt,status,daysToRenewal')
  assert.equal(lines[1], 'p-1,patent,"Acme, Inc. ""Sensor""",Acme,CN,2020-01-01,2022-01-01,2030-01-01,active,1461')
  assert.equal(lines.length, 2)
})

test('reportPortfolio falls back to Markdown and describes an empty portfolio', () => {
  const report = reportPortfolio({ assets: [] }, { asOf: AS_OF, format: 'pdf' })
  assert.equal(report.format, 'markdown')
  assert.equal(report.rows, 0)
  assert.match(report.content, /No assets/)
  assert.match(report.content, /No findings/)
})
