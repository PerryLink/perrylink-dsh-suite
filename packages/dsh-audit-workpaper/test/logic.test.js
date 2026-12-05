import test from 'node:test'
import assert from 'node:assert/strict'
import { checkWorkpaper, createWorkpaper, exportWorkpaper } from '../lib/logic.js'

const now = '2025-01-01T00:00:00.000Z'

function fixture(overrides = {}) {
  return createWorkpaper({
    id: 'wp-2025',
    period: '2025',
    accounts: [
      { code: '1000', name: 'Cash', amount: 120000, material: true },
      { code: '2000', name: 'Payables', amount: 50000 },
    ],
    samples: [
      { id: 'S-1', account: '1000', amount: 5000, evidenceIds: ['E-1'] },
    ],
    evidence: [
      { id: 'E-1', type: 'file', ref: 'evidence/bank.pdf', date: '2025-01-01' },
    ],
    conclusions: [{ account: '1000', text: 'Cash is fairly stated' }],
    ...overrides,
  }, now)
}

test('createWorkpaper normalizes fields and generates id and createdAt', () => {
  const workpaper = createWorkpaper({
    period: ' 2025-Q4 ',
    accounts: [{ code: 1000, name: ' Cash ', amount: '120.50', material: 'yes' }],
    samples: [{ account: '1000', evidence: ['E-1', 'E-1', { id: 'E-2' }] }],
    evidence: [{ ref: 'a.pdf' }],
    conclusions: '  clean  ',
  }, now)
  assert.match(workpaper.id, /^wp-[a-z0-9]+$/)
  assert.equal(workpaper.period, '2025-Q4')
  assert.equal(workpaper.createdAt, now)
  assert.deepEqual(workpaper.accounts, [{ code: '1000', name: 'Cash', amount: 120.5, material: true }])
  assert.equal(workpaper.samples[0].id, 'S-1')
  assert.deepEqual(workpaper.samples[0].evidenceIds, ['E-1', 'E-2'])
  assert.deepEqual(workpaper.evidence[0], { id: 'E-1', type: 'file', ref: 'a.pdf', date: '' })
  assert.deepEqual(workpaper.conclusions, [{ account: '', text: 'clean' }])
})

test('createWorkpaper tolerates malformed input', () => {
  const workpaper = createWorkpaper(null, now)
  assert.deepEqual(workpaper.accounts, [])
  assert.deepEqual(workpaper.samples, [])
  assert.deepEqual(workpaper.evidence, [])
  assert.deepEqual(workpaper.conclusions, [])
  assert.equal(workpaper.period, '')
  const partial = createWorkpaper({ accounts: 'nope', samples: [null], evidence: [7], conclusions: [1] }, now)
  assert.deepEqual(partial.accounts, [])
  assert.deepEqual(partial.samples, [])
  assert.deepEqual(partial.evidence, [])
  assert.deepEqual(partial.conclusions, [])
})

test('checkWorkpaper accepts a complete workpaper', () => {
  const result = checkWorkpaper(fixture())
  assert.equal(result.ok, true)
  assert.equal(result.issues.length, 0)
  assert.equal(result.summary.accounts, 2)
  assert.equal(result.summary.auditedAccounts, 1)
  assert.equal(result.summary.coveredAccounts, 1)
  assert.equal(result.summary.coverageRatio, 0.5)
})

test('checkWorkpaper reports missing period, accounts, and samples', () => {
  const result = checkWorkpaper({ id: 'wp-empty', period: '', accounts: [], samples: [], evidence: [], conclusions: [] })
  assert.equal(result.ok, false)
  const codes = result.issues.map((issue) => issue.code)
  assert.ok(codes.includes('missing-period'))
  assert.ok(codes.includes('no-accounts'))
  assert.ok(codes.includes('no-samples'))
  assert.ok(codes.includes('no-evidence'))
  assert.ok(codes.includes('no-conclusions'))
})

test('checkWorkpaper catches unknown account and evidence references', () => {
  const result = checkWorkpaper(fixture({
    samples: [
      { id: 'S-1', account: '9999', amount: 10, evidenceIds: ['E-9'] },
    ],
  }))
  assert.equal(result.ok, false)
  const codes = result.issues.map((issue) => issue.code)
  assert.ok(codes.includes('sample-unknown-account'))
  assert.ok(codes.includes('sample-unknown-evidence'))
})

test('checkWorkpaper catches duplicate account, sample, and evidence ids', () => {
  const result = checkWorkpaper(fixture({
    accounts: [
      { code: '1000', name: 'Cash', amount: 1 },
      { code: '1000', name: 'Cash again', amount: 2 },
    ],
    samples: [
      { id: 'S-1', account: '1000', evidenceIds: ['E-1'] },
      { id: 'S-1', account: '1000', evidenceIds: ['E-1'] },
    ],
    evidence: [
      { id: 'E-1', ref: 'a' },
      { id: 'E-1', ref: 'b' },
    ],
  }))
  const codes = result.issues.map((issue) => issue.code)
  assert.ok(codes.includes('duplicate-account'))
  assert.ok(codes.includes('duplicate-sample'))
  assert.ok(codes.includes('duplicate-evidence'))
})

test('checkWorkpaper reports uncovered audited accounts', () => {
  const result = checkWorkpaper(fixture({
    accounts: [
      { code: '1000', name: 'Cash', amount: 100, material: true },
      { code: '2000', name: 'Payables', amount: 200, material: true },
    ],
  }))
  assert.equal(result.ok, true)
  const uncovered = result.issues.filter((issue) => issue.code === 'uncovered-account')
  assert.deepEqual(uncovered.map((issue) => issue.ref), ['2000'])
  assert.equal(uncovered[0].severity, 'warning')
})

test('checkWorkpaper falls back to the materiality threshold for coverage', () => {
  const result = checkWorkpaper(fixture({
    accounts: [
      { code: '1000', name: 'Cash', amount: 1000 },
      { code: '2000', name: 'Payables', amount: 900000 },
    ],
    samples: [{ id: 'S-1', account: '1000', evidenceIds: ['E-1'] }],
    materiality: 500000,
  }))
  assert.equal(result.summary.auditedAccounts, 1)
  assert.deepEqual(
    result.issues.filter((issue) => issue.code === 'uncovered-account').map((issue) => issue.ref),
    ['2000'],
  )
})

test('checkWorkpaper warns when samples lack evidence', () => {
  const result = checkWorkpaper(fixture({
    samples: [{ id: 'S-1', account: '1000' }],
  }))
  assert.ok(result.issues.some((issue) => issue.code === 'sample-no-evidence'))
  assert.equal(result.ok, true)
})

test('exportWorkpaper renders all Markdown sections', () => {
  const markdown = exportWorkpaper(fixture({ materiality: 10000 }))
  assert.match(markdown, /^# Audit workpaper wp-2025/)
  assert.match(markdown, /\*\*Materiality:\*\* 10000\.00/)
  assert.match(markdown, /## Accounts/)
  assert.match(markdown, /\| 1000 \| Cash \| 120000\.00 \| yes \| 1 \|/)
  assert.match(markdown, /## Samples/)
  assert.match(markdown, /\| E-1 \| file \| evidence\/bank\.pdf \| 2025-01-01 \|/)
  assert.match(markdown, /## Conclusions/)
  assert.match(markdown, /\*\*1000:\*\* Cash is fairly stated/)
  assert.match(exportWorkpaper({}), /_No accounts\._/)
  assert.match(exportWorkpaper({}), /_No conclusions\._/)
})

test('exportWorkpaper renders CSV with escaping and coverage columns', () => {
  const csv = exportWorkpaper(fixture({
    accounts: [
      { code: '1000', name: 'Cash, "main"', amount: 120000, material: true },
      { code: '2000', name: 'Payables', amount: 50000 },
    ],
  }), 'csv')
  const lines = csv.trimEnd().split('\n')
  assert.equal(lines[0], 'code,name,amount,material,samples,covered')
  assert.equal(lines[1], '1000,"Cash, ""main""",120000.00,true,1,true')
  assert.equal(lines[2], '2000,Payables,50000.00,false,0,false')
  assert.equal(exportWorkpaper({}, 'csv'), 'code,name,amount,material,samples,covered\n')
  assert.match(exportWorkpaper({ id: 'x' }, 'unknown'), /^# Audit workpaper x/)
})
