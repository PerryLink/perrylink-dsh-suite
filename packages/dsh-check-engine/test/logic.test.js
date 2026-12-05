import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizePack, runPack, toSarif } from '../lib/logic.js'

const pack = {
  id: 'test-pack',
  name: 'Test pack',
  version: '0.1.0',
  rules: [
    { id: 'R1', type: 'regex', mode: 'required', severity: 'high', pattern: '投标函', message: 'missing bid letter' },
    { id: 'R2', type: 'regex', mode: 'forbidden', severity: 'high', pattern: 'TODO', message: 'placeholder found' },
    { id: 'R3', type: 'regex', mode: 'extract', severity: 'info', pattern: '金额[：:]\\s*([0-9]+)', message: 'amount' },
    { id: 'R4', type: 'field', field: 'bidder.name', required: true, severity: 'high', message: 'missing bidder' },
    { id: 'R5', type: 'field', field: 'price', min: 1, max: 100, severity: 'medium', message: 'price out of range' },
  ],
}

test('required regex reports a missing finding', () => {
  const result = runPack(pack, { text: 'no such content' })
  assert.equal(result.findings.some((finding) => finding.ruleId === 'R1' && finding.kind === 'missing-required'), true)
})

test('required regex passes when present', () => {
  const result = runPack(pack, { text: '投标函已附' })
  assert.equal(result.findings.some((finding) => finding.ruleId === 'R1'), false)
})

test('forbidden regex reports match with line number', () => {
  const result = runPack(pack, { text: '第一行\nTODO 待补充' })
  const finding = result.findings.find((item) => item.ruleId === 'R2')
  assert.equal(finding.kind, 'forbidden-match')
  assert.equal(finding.line, 2)
})

test('extract rule returns info findings', () => {
  const result = runPack(pack, { text: '投标函\n金额：120万元' })
  const finding = result.findings.find((item) => item.ruleId === 'R3')
  assert.equal(finding.severity, 'info')
  assert.equal(finding.value, '120')
})

test('field rules check required and numeric bounds', () => {
  const result = runPack(pack, { data: { price: 200 } })
  assert.equal(result.findings.some((item) => item.ruleId === 'R4' && item.kind === 'missing-field'), true)
  assert.equal(result.findings.some((item) => item.ruleId === 'R5' && item.kind === 'above-max'), true)
})

test('summary counts severities', () => {
  const result = runPack(pack, { text: 'TODO', data: { price: 0 } })
  assert.equal(result.summary.total, result.findings.length)
  assert.equal(result.summary.high, 3)
  assert.equal(result.summary.medium, 1)
})

test('SARIF output has version and results', () => {
  const result = runPack(pack, { text: 'TODO' })
  const sarif = toSarif(pack, result)
  assert.equal(sarif.version, '2.1.0')
  assert.equal(sarif.runs.length, 1)
  assert.equal(sarif.runs[0].results.length, result.findings.length)
  assert.equal(sarif.runs[0].tool.driver.name, 'dsh-check-engine')
})

test('normalizePack fills defaults', () => {
  const normalized = normalizePack({ rules: [{ pattern: 'x' }] })
  assert.equal(normalized.id, 'unnamed-pack')
  assert.equal(normalized.rules[0].id, 'R-1')
  assert.equal(normalized.rules[0].severity, 'medium')
})
