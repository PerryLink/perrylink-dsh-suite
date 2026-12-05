/**
 * Pure financial-statement logic. No DSH imports, no filesystem access.
 *
 * A statement is `{ assets, liabilities, equity, revenue, expenses, netIncome }`
 * where each field is a number, a numeric string, or an array of line items
 * carrying an `amount` / `value` / `balance` / `total`. Arrays are summed.
 */

export const STATEMENT_FIELDS = Object.freeze([
  'assets',
  'liabilities',
  'equity',
  'revenue',
  'expenses',
  'netIncome',
])

const AMOUNT_KEYS = ['amount', 'value', 'balance', 'total']
const BLOCKING = new Set(['critical', 'high', 'medium'])
const DEFAULT_TOLERANCE = 0.01

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function round6(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6
}

function itemAmount(item) {
  if (typeof item === 'number' || typeof item === 'string') return toNumber(item)
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null
  for (const key of AMOUNT_KEYS) {
    if (item[key] === undefined) continue
    const value = toNumber(item[key])
    return value
  }
  return null
}

/**
 * Convert a field to a single number: numbers/strings pass through, arrays of
 * line items are summed. Returns `null` for missing or unusable values; any
 * unusable array item makes the whole field unusable.
 */
export function sumValue(value) {
  if (value === null || value === undefined || value === '') return null
  if (Array.isArray(value)) {
    if (value.length === 0) return 0
    let total = 0
    for (const item of value) {
      const amount = itemAmount(item)
      if (amount === null) return null
      total += amount
    }
    return round2(total)
  }
  if (typeof value === 'object') return itemAmount(value)
  return toNumber(value)
}

/**
 * Normalize every statement field and record which fields were absent or
 * present-but-unusable.
 */
export function normalizeStatement(input) {
  const statement = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const values = {}
  const missingFields = []
  const invalidFields = []
  for (const field of STATEMENT_FIELDS) {
    const raw = statement[field]
    if (raw === undefined || raw === null || raw === '') {
      values[field] = null
      missingFields.push(field)
      continue
    }
    const value = sumValue(raw)
    values[field] = value
    if (value === null) invalidFields.push(field)
  }
  return { values, missingFields, invalidFields }
}

function toleranceOf(options) {
  const raw = toNumber(options?.tolerance)
  return raw !== null && raw >= 0 ? raw : DEFAULT_TOLERANCE
}

function baseFindings(normalized, tolerance) {
  const { values, missingFields, invalidFields } = normalized
  const findings = []
  const add = (code, severity, message, extra = {}) => findings.push({
    code,
    severity,
    message,
    ...extra,
  })

  for (const field of missingFields) {
    add('missing-field', 'high', `Statement field is missing: ${field}.`, { field })
  }
  for (const field of invalidFields) {
    add('invalid-field', 'high', `Statement field is not a number or a numeric line-item array: ${field}.`, { field })
  }

  const assets = values.assets
  const liabilities = values.liabilities
  const equity = values.equity
  const revenue = values.revenue
  const expenses = values.expenses
  const reportedNetIncome = values.netIncome
  const liabilitiesAndEquity = liabilities !== null && equity !== null
    ? round2(liabilities + equity)
    : null
  const balanceDifference = assets !== null && liabilitiesAndEquity !== null
    ? round2(assets - liabilitiesAndEquity)
    : null
  const balanceChecked = balanceDifference !== null
  const balanceOk = balanceChecked && Math.abs(balanceDifference) <= tolerance
  if (balanceChecked && !balanceOk) {
    add(
      'balance-mismatch',
      'high',
      `Assets ${assets} do not equal liabilities + equity ${liabilitiesAndEquity} (difference ${balanceDifference}).`,
      { assets, liabilities, equity, liabilitiesAndEquity, difference: balanceDifference },
    )
  }

  const computedNetIncome = revenue !== null && expenses !== null
    ? round2(revenue - expenses)
    : null
  const netIncomeChecked = reportedNetIncome !== null && computedNetIncome !== null
  const netIncomeDifference = netIncomeChecked
    ? round2(reportedNetIncome - computedNetIncome)
    : null
  const netIncomeOk = netIncomeChecked && Math.abs(netIncomeDifference) <= tolerance
  if (netIncomeChecked && !netIncomeOk) {
    add(
      'net-income-mismatch',
      'high',
      `Net income ${reportedNetIncome} does not equal revenue - expenses ${computedNetIncome} (difference ${netIncomeDifference}).`,
      { reported: reportedNetIncome, computed: computedNetIncome, difference: netIncomeDifference },
    )
  }

  const checks = {
    balance: {
      checked: balanceChecked,
      ok: balanceOk,
      assets,
      liabilities,
      equity,
      liabilitiesAndEquity,
      difference: balanceDifference,
    },
    netIncome: {
      checked: netIncomeChecked,
      ok: netIncomeOk,
      reported: reportedNetIncome,
      computed: computedNetIncome,
      difference: netIncomeDifference,
    },
  }
  return { findings, checks, computedNetIncome }
}

function summarize(findings) {
  const summary = { total: findings.length, critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  return summary
}

/**
 * Check the two accounting identities:
 * `assets = liabilities + equity` and `netIncome = revenue - expenses`.
 * A difference within `options.tolerance` (default 0.01) passes.
 */
export function checkStatement(input, options = {}) {
  const normalized = normalizeStatement(input)
  const tolerance = toleranceOf(options)
  const { findings, checks } = baseFindings(normalized, tolerance)
  return {
    ok: !findings.some((finding) => BLOCKING.has(finding.severity)),
    findings,
    summary: summarize(findings),
    totals: normalized.values,
    checks,
    tolerance,
  }
}

/**
 * Compute debt ratio (liabilities / assets), net margin (net income / revenue)
 * and expense ratio (expenses / revenue). A zero or unusable denominator gives
 * `null`. Net income falls back to revenue - expenses when it is absent.
 */
export function ratios(input) {
  const { values } = normalizeStatement(input)
  const netIncome = values.netIncome !== null
    ? values.netIncome
    : values.revenue !== null && values.expenses !== null
      ? round2(values.revenue - values.expenses)
      : null
  const ratio = (numerator, denominator) => {
    if (numerator === null || denominator === null || denominator === 0) return null
    return round6(numerator / denominator)
  }
  return {
    assets: values.assets,
    liabilities: values.liabilities,
    equity: values.equity,
    revenue: values.revenue,
    expenses: values.expenses,
    netIncome,
    debtRatio: ratio(values.liabilities, values.assets),
    netMargin: ratio(netIncome, values.revenue),
    expenseRatio: ratio(values.expenses, values.revenue),
  }
}

/**
 * List anomalies beyond the accounting identities: missing fields, negative
 * values/equity, liabilities without assets, zero revenue, and a net loss.
 */
export function anomalies(input, options = {}) {
  const normalized = normalizeStatement(input)
  const tolerance = toleranceOf(options)
  const { findings, checks } = baseFindings(normalized, tolerance)
  const { values } = normalized
  const add = (code, severity, message, extra = {}) => findings.push({
    code,
    severity,
    message,
    ...extra,
  })

  if (values.equity !== null && values.equity < 0) {
    add('negative-equity', 'high', `Equity is negative (${values.equity}).`, { field: 'equity', value: values.equity })
  }
  for (const field of ['assets', 'liabilities', 'revenue', 'expenses']) {
    if (values[field] !== null && values[field] < 0) {
      add('negative-value', 'medium', `Field ${field} is negative (${values[field]}).`, { field, value: values[field] })
    }
  }
  if (values.assets === 0 && values.liabilities !== null && values.liabilities > 0) {
    add('no-assets-with-liabilities', 'high', 'Assets are zero but liabilities are positive.', {
      assets: values.assets,
      liabilities: values.liabilities,
    })
  }
  if (values.revenue === 0) {
    add('zero-revenue', 'low', 'Revenue is zero; margin ratios are undefined.', { field: 'revenue' })
  }
  const netIncome = values.netIncome !== null ? values.netIncome : checks.netIncome.computed
  if (netIncome !== null && netIncome < 0) {
    add('net-loss', 'info', `Net result is a loss (${netIncome}).`, { netIncome })
  }
  return findings
}
