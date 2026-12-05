import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_RULES,
  normalizeRules,
  normalizeTransactions,
  scanFraud,
  validateRules,
} from '../lib/logic.js'

test('a clean ledger yields no findings and a zero score', () => {
  const result = scanFraud([
    { id: 'T1', amount: 1200.5, date: '2026-12-07', vendor: 'Acme', employee: 'Alice', type: 'invoice' },
    { id: 'T2', amount: 800.75, date: '2026-12-08', vendor: 'Beta', employee: 'Bob', type: 'invoice' },
  ])
  assert.deepEqual(result.findings, [])
  assert.equal(result.score, 0)
  assert.equal(result.summary.scanned, 2)
  assert.equal(result.summary.skipped, 0)
  assert.equal(result.summary.flaggedTransactions, 0)
  assert.deepEqual(result.summary.byCode, {})
})

test('duplicate invoices are grouped by vendor, amount and date', () => {
  const result = scanFraud([
    { id: 'D1', amount: 1234.56, date: '2026-12-07', vendor: 'Acme' },
    { id: 'D2', amount: 1234.56, date: '2026-12-07', vendor: 'Acme' },
  ])
  assert.equal(result.findings.length, 1)
  const finding = result.findings[0]
  assert.equal(finding.code, 'duplicate-invoice')
  assert.equal(finding.severity, 'high')
  assert.deepEqual(finding.txnIds, ['D1', 'D2'])
  assert.equal(finding.amount, 1234.56)
  assert.equal(result.score, 15)
})

test('a repeated invoice id is a duplicate even across dates and vendors', () => {
  const result = scanFraud([
    { id: 'I1', invoiceId: 'INV-9', amount: 500.25, date: '2026-12-07', vendor: 'Alpha' },
    { id: 'I2', invoiceId: 'INV-9', amount: 500.25, date: '2026-12-09', vendor: 'Beta' },
  ])
  const finding = result.findings.find((item) => item.code === 'duplicate-invoice')
  assert.equal(finding.invoiceId, 'INV-9')
  assert.deepEqual(finding.txnIds, ['I1', 'I2'])
})

test('rounded amounts are flagged above the threshold only', () => {
  const result = scanFraud([
    { id: 'R1', amount: 4000, date: '2026-12-07', vendor: 'Vendor A' },
    { id: 'R2', amount: 4000.5, date: '2026-12-07', vendor: 'Vendor B' },
  ])
  assert.deepEqual(result.findings.map((finding) => finding.code), ['round-amount'])
  assert.equal(result.findings[0].txnIds[0], 'R1')
  assert.equal(result.score, 3)

  const raised = scanFraud([{ id: 'R3', amount: 4000, date: '2026-12-07', vendor: 'Vendor C' }], { roundMinAmount: 5000 })
  assert.equal(raised.findings.length, 0)
})

test('weekend and holiday dates are flagged and weekends can be disabled', () => {
  const weekend = scanFraud([{ id: 'W1', amount: 100.25, date: '2026-12-05', vendor: 'V' }])
  assert.equal(weekend.findings[0].code, 'weekend-transaction')
  assert.equal(weekend.findings[0].severity, 'medium')

  const holiday = scanFraud(
    [{ id: 'H1', amount: 100.25, date: '2026-12-08', vendor: 'V' }],
    { holidays: ['2026-12-08'] },
  )
  assert.equal(holiday.findings[0].code, 'holiday-transaction')

  const disabled = scanFraud(
    [{ id: 'W2', amount: 100.25, date: '2026-12-05', vendor: 'V' }],
    { weekends: false },
  )
  assert.equal(disabled.findings.length, 0)
})

test('split payments below the threshold but above it in aggregate are flagged', () => {
  const result = scanFraud([
    { id: 'S1', amount: 6000.5, date: '2026-12-07', vendor: 'Vendor X', employee: 'Eve' },
    { id: 'S2', amount: 6000.5, date: '2026-12-08', vendor: 'Vendor X', employee: 'Eve' },
  ])
  const finding = result.findings.find((item) => item.code === 'split-transaction')
  assert.equal(finding.severity, 'high')
  assert.deepEqual(finding.txnIds, ['S1', 'S2'])
  assert.equal(finding.total, 12001)
  assert.equal(finding.windowDays, 3)

  const apart = scanFraud([
    { id: 'S3', amount: 6000.5, date: '2026-12-01', vendor: 'Vendor Y', employee: 'Eve' },
    { id: 'S4', amount: 6000.5, date: '2026-12-10', vendor: 'Vendor Y', employee: 'Eve' },
  ])
  assert.equal(apart.findings.some((item) => item.code === 'split-transaction'), false)

  const small = scanFraud([
    { id: 'S5', amount: 4000.1, date: '2026-12-07', vendor: 'Vendor Z' },
    { id: 'S6', amount: 4000.1, date: '2026-12-08', vendor: 'Vendor Z' },
  ])
  assert.equal(small.findings.some((item) => item.code === 'split-transaction'), false)
})

test('a vendor that matches the employee name is flagged', () => {
  const result = scanFraud([
    { id: 'VE1', amount: 250.25, date: '2026-12-07', vendor: 'ACME Corp.', employee: 'acme corp' },
  ])
  assert.equal(result.findings[0].code, 'vendor-employee-match')
  assert.equal(result.score, 15)

  const different = scanFraud([
    { id: 'VE2', amount: 250.25, date: '2026-12-07', vendor: 'ACME Corp.', employee: 'Alice' },
  ])
  assert.equal(different.findings.length, 0)
})

test('amounts over the configured threshold are reported', () => {
  const result = scanFraud([
    { id: 'O1', amount: 15000.25, date: '2026-12-07', vendor: 'Big Co' },
  ])
  assert.equal(result.findings[0].code, 'over-threshold')
  assert.equal(result.findings[0].severity, 'medium')
  assert.equal(result.score, 8)

  const disabled = scanFraud(
    [{ id: 'O2', amount: 15000.25, date: '2026-12-07', vendor: 'Big Co' }],
    { overThreshold: 0 },
  )
  assert.equal(disabled.findings.length, 0)
})

test('score and summary aggregate multiple findings deterministically', () => {
  const result = scanFraud([
    { id: 'A1', amount: 1234.56, date: '2026-12-07', vendor: 'Acme' },
    { id: 'A2', amount: 1234.56, date: '2026-12-07', vendor: 'Acme' },
    { id: 'A3', amount: 4000, date: '2026-12-07', vendor: 'Beta' },
  ])
  assert.equal(result.summary.total, 2)
  assert.equal(result.summary.high, 1)
  assert.equal(result.summary.low, 1)
  assert.equal(result.summary.scanned, 3)
  assert.equal(result.summary.flaggedTransactions, 3)
  assert.deepEqual(result.summary.byCode, { 'duplicate-invoice': 1, 'round-amount': 1 })
  assert.equal(result.score, 18)
})

test('malformed rows are skipped without throwing', () => {
  const result = scanFraud([
    null,
    { id: 'bad', amount: 'x' },
    { id: 'ok', amount: 50.5, date: '2026-12-07', vendor: 'V' },
  ])
  assert.equal(result.findings.length, 0)
  assert.equal(result.summary.scanned, 1)
  assert.equal(result.summary.skipped, 2)
  assert.equal(result.score, 0)
  assert.deepEqual(scanFraud(undefined), {
    findings: [],
    score: 0,
    summary: {
      total: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0,
      scanned: 0,
      skipped: 0,
      flaggedTransactions: 0,
      byCode: {},
    },
  })
})

test('rules normalize and validate with field-level errors and warnings', () => {
  const rules = normalizeRules({
    roundAmount: false,
    overThreshold: '5000',
    weekends: false,
    holidays: ['2026-12-08', 'bad', '2026-12-08'],
    splitWindowDays: -1,
    splitMinCount: 1,
    unknown: true,
  })
  assert.equal(rules.roundAmount, false)
  assert.equal(rules.overThreshold, 5000)
  assert.equal(rules.weekends, false)
  assert.deepEqual(rules.holidays, ['2026-12-08'])
  assert.equal(rules.splitWindowDays, DEFAULT_RULES.splitWindowDays)
  assert.equal(rules.splitMinCount, 2)

  const checked = validateRules({
    overThreshold: -1,
    holidays: ['nope'],
    splitMinCount: 1,
    weekends: 'yes',
    threshold: 5,
  })
  assert.equal(checked.valid, false)
  assert.deepEqual(checked.errors.map((error) => error.field), ['weekends', 'overThreshold', 'splitMinCount', 'holidays[0]'])
  assert.deepEqual(checked.warnings.map((warning) => warning.field), ['threshold'])
  assert.equal(checked.rules.overThreshold, DEFAULT_RULES.overThreshold)

  assert.equal(validateRules(null).valid, true)
  assert.equal(validateRules('nope').valid, false)
})

test('transaction normalization keeps generated ids and invalid dates null', () => {
  const normalized = normalizeTransactions([
    { amount: 10, date: '2026-02-30', vendor: 'V' },
    { id: 'X', amount: '20', date: '2026-12-07T10:00:00Z' },
  ])
  assert.equal(normalized.transactions[0].id, 'T-1')
  assert.equal(normalized.transactions[0].dateMs, null)
  assert.equal(normalized.transactions[1].amount, 20)
  assert.equal(normalized.transactions[1].date, '2026-12-07')
})
