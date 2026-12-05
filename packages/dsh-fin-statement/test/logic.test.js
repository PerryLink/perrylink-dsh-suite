import test from 'node:test'
import assert from 'node:assert/strict'
import {
  anomalies,
  checkStatement,
  normalizeStatement,
  ratios,
  sumValue,
} from '../lib/logic.js'

const good = {
  assets: 100000,
  liabilities: 40000,
  equity: 60000,
  revenue: 80000,
  expenses: 50000,
  netIncome: 30000,
}

test('a balanced statement passes both identities', () => {
  const result = checkStatement(good)
  assert.equal(result.ok, true)
  assert.deepEqual(result.findings, [])
  assert.deepEqual(result.summary, { total: 0, critical: 0, high: 0, medium: 0, low: 0, info: 0 })
  assert.deepEqual(result.checks.balance, {
    checked: true,
    ok: true,
    assets: 100000,
    liabilities: 40000,
    equity: 60000,
    liabilitiesAndEquity: 100000,
    difference: 0,
  })
  assert.deepEqual(result.checks.netIncome, {
    checked: true,
    ok: true,
    reported: 30000,
    computed: 30000,
    difference: 0,
  })
  assert.equal(result.tolerance, 0.01)
})

test('an asset/liability/equity break is reported with the difference', () => {
  const result = checkStatement({ ...good, assets: 101000 })
  assert.equal(result.ok, false)
  const finding = result.findings.find((item) => item.code === 'balance-mismatch')
  assert.equal(finding.severity, 'high')
  assert.equal(finding.difference, 1000)
  assert.equal(result.checks.balance.ok, false)
})

test('a net-income break is reported separately', () => {
  const result = checkStatement({ ...good, netIncome: 20000 })
  const finding = result.findings.find((item) => item.code === 'net-income-mismatch')
  assert.equal(finding.reported, 20000)
  assert.equal(finding.computed, 30000)
  assert.equal(finding.difference, -10000)
  assert.equal(result.findings.filter((item) => item.code === 'balance-mismatch').length, 0)
})

test('detail arrays and numeric strings are summed into totals', () => {
  const detailed = {
    assets: [{ name: 'cash', amount: 60000 }, { name: 'receivables', value: '40000' }],
    liabilities: [{ amount: 40000 }],
    equity: 60000,
    revenue: [{ label: 'sales', value: 80000 }],
    expenses: '50000',
    netIncome: 30000,
  }
  const result = checkStatement(detailed)
  assert.equal(result.ok, true)
  assert.equal(result.totals.assets, 100000)
  assert.equal(result.totals.expenses, 50000)
  assert.equal(result.checks.balance.difference, 0)
})

test('missing fields are reported without inventing a mismatch', () => {
  const partial = checkStatement({ assets: 100 })
  assert.equal(partial.ok, false)
  assert.equal(partial.findings.filter((item) => item.code === 'missing-field').length, 5)
  assert.equal(partial.findings.some((item) => item.code === 'balance-mismatch'), false)
  assert.equal(partial.checks.balance.checked, false)
  assert.equal(partial.checks.netIncome.checked, false)

  const empty = checkStatement(null)
  assert.equal(empty.findings.length, 6)
  assert.equal(empty.totals.assets, null)
})

test('unusable line items become invalid-field findings', () => {
  const result = checkStatement({
    ...good,
    assets: [{ amount: 1 }, { name: 'no amount' }],
  })
  assert.equal(result.totals.assets, null)
  assert.equal(result.findings.some((item) => item.code === 'invalid-field' && item.field === 'assets'), true)
  assert.equal(result.checks.balance.checked, false)

  assert.equal(sumValue([{ amount: 1 }, { value: '2' }]), 3)
  assert.equal(sumValue([]), 0)
  assert.equal(sumValue('12.5'), 12.5)
  assert.equal(sumValue([{ amount: 1 }, null]), null)
  assert.equal(sumValue(undefined), null)
})

test('ratios compute debt, net margin and expense ratios', () => {
  const result = ratios(good)
  assert.equal(result.debtRatio, 0.4)
  assert.equal(result.netMargin, 0.375)
  assert.equal(result.expenseRatio, 0.625)
  assert.equal(result.netIncome, 30000)
})

test('ratios return null for zero denominators and malformed input', () => {
  const zero = ratios({ assets: 0, revenue: 0, liabilities: 10, expenses: 50, netIncome: null, equity: -10 })
  assert.equal(zero.debtRatio, null)
  assert.equal(zero.netMargin, null)
  assert.equal(zero.expenseRatio, null)
  assert.equal(zero.netIncome, -50)

  const empty = ratios(null)
  assert.equal(empty.debtRatio, null)
  assert.equal(empty.netMargin, null)
  assert.equal(empty.expenseRatio, null)
  assert.equal(empty.assets, null)
})

test('tolerance controls when a small difference passes', () => {
  const near = { ...good, assets: 100.02, liabilities: 50, equity: 50, revenue: 10, expenses: 0, netIncome: 10 }
  assert.equal(checkStatement(near).ok, false)
  assert.equal(checkStatement(near, { tolerance: 0.05 }).ok, true)
  assert.equal(checkStatement({ ...good, assets: 100.005, liabilities: 50, equity: 50, revenue: 10, expenses: 0, netIncome: 10 }).ok, true)
})

test('anomalies add negativity, no-asset and revenue signals', () => {
  const findings = anomalies({
    assets: 100,
    liabilities: 200,
    equity: -100,
    revenue: 0,
    expenses: 100,
    netIncome: -100,
  })
  const codes = findings.map((finding) => finding.code)
  assert.equal(codes.includes('negative-equity'), true)
  assert.equal(codes.includes('zero-revenue'), true)
  assert.equal(codes.includes('net-loss'), true)
  assert.equal(findings.find((finding) => finding.code === 'negative-equity').severity, 'high')
  assert.equal(anomalies(null).length, 6)

  const negative = anomalies({ ...good, assets: 100000, revenue: -1, expenses: -2, netIncome: 1 })
  assert.equal(negative.some((finding) => finding.code === 'negative-value' && finding.field === 'revenue'), true)
})

test('normalizeStatement separates missing from invalid fields', () => {
  const normalized = normalizeStatement({ assets: [], liabilities: '', equity: 'x', revenue: 0 })
  assert.equal(normalized.values.assets, 0)
  assert.deepEqual(normalized.missingFields, ['liabilities', 'expenses', 'netIncome'])
  assert.deepEqual(normalized.invalidFields, ['equity'])
  assert.equal(normalized.values.revenue, 0)
})
