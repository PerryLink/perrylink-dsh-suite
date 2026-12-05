/**
 * Pure rule-based fraud scanning. No DSH imports, no filesystem access.
 *
 * A transaction is `{ id, amount, date, vendor, employee, type }`; `date` is a
 * `YYYY-MM-DD` calendar day. Rules are plain data and every detector is
 * deterministic, so the same ledger always yields the same findings and score.
 */

const DAY_MS = 86400000
const SCORE_WEIGHTS = { critical: 30, high: 15, medium: 8, low: 3, info: 0 }
const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info']

export const DEFAULT_RULES = Object.freeze({
  roundAmount: true,
  roundMinAmount: 1000,
  overThreshold: 10000,
  weekends: true,
  holidays: [],
  splitWindowDays: 3,
  splitThreshold: 10000,
  splitMinCount: 2,
  vendorEmployeeMatch: true,
})

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function nonNegative(value, fallback) {
  const number = toNumber(value)
  return number !== null && number >= 0 ? number : fallback
}

function nonNegativeInteger(value, fallback) {
  const number = nonNegative(value, fallback)
  return Number.isInteger(number) ? number : fallback
}

function dayKey(value) {
  const text = String(value ?? '').trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) return null
  return text
}

function parseDay(value) {
  const text = String(value ?? '').trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(text)
  if (!match) return null
  const key = dayKey(`${match[1]}-${match[2]}-${match[3]}`)
  if (!key) return null
  return { key, ms: new Date(`${key}T00:00:00Z`).getTime() }
}

function normalizeName(value) {
  return String(value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

/** Normalize a rules object; bad values fall back to defaults. */
export function normalizeRules(input) {
  const rules = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const holidays = Array.isArray(rules.holidays)
    ? [...new Set(rules.holidays.map(dayKey).filter(Boolean))]
    : []
  return {
    roundAmount: rules.roundAmount !== false,
    roundMinAmount: nonNegative(rules.roundMinAmount, DEFAULT_RULES.roundMinAmount),
    overThreshold: nonNegative(rules.overThreshold, DEFAULT_RULES.overThreshold),
    weekends: rules.weekends !== false,
    holidays,
    splitWindowDays: nonNegativeInteger(rules.splitWindowDays, DEFAULT_RULES.splitWindowDays),
    splitThreshold: nonNegative(rules.splitThreshold, DEFAULT_RULES.splitThreshold),
    splitMinCount: Math.max(2, nonNegativeInteger(rules.splitMinCount, DEFAULT_RULES.splitMinCount)),
    vendorEmployeeMatch: rules.vendorEmployeeMatch !== false,
  }
}

/**
 * Validate a raw rules object without throwing. Unknown keys are warnings; bad
 * values are errors with a field path. Normalized rules are always returned.
 */
export function validateRules(input) {
  const errors = []
  const warnings = []
  if (input === undefined || input === null) {
    return { valid: true, errors, warnings, rules: normalizeRules(null) }
  }
  if (typeof input !== 'object' || Array.isArray(input)) {
    errors.push({ field: 'rules', message: 'rules must be an object' })
    return { valid: false, errors, warnings, rules: normalizeRules(null) }
  }

  for (const key of Object.keys(input)) {
    if (!Object.hasOwn(DEFAULT_RULES, key)) {
      warnings.push({ field: key, message: 'unknown rule field (ignored)' })
    }
  }
  for (const field of ['roundAmount', 'weekends', 'vendorEmployeeMatch']) {
    if (input[field] !== undefined && typeof input[field] !== 'boolean') {
      errors.push({ field, message: 'must be a boolean' })
    }
  }
  for (const field of ['roundMinAmount', 'overThreshold', 'splitThreshold']) {
    if (input[field] === undefined) continue
    const value = toNumber(input[field])
    if (value === null || value < 0) {
      errors.push({ field, message: 'must be a non-negative number' })
    }
  }
  for (const field of ['splitWindowDays', 'splitMinCount']) {
    if (input[field] === undefined) continue
    const value = toNumber(input[field])
    if (value === null || value < 0 || !Number.isInteger(value)) {
      errors.push({ field, message: 'must be a non-negative integer' })
    }
  }
  if (input.splitMinCount !== undefined) {
    const value = toNumber(input.splitMinCount)
    if (value !== null && value >= 0 && value < 2) {
      errors.push({ field: 'splitMinCount', message: 'must be at least 2' })
    }
  }
  if (input.holidays !== undefined) {
    if (!Array.isArray(input.holidays)) {
      errors.push({ field: 'holidays', message: 'must be an array of YYYY-MM-DD dates' })
    } else {
      input.holidays.forEach((entry, index) => {
        if (dayKey(entry) === null) {
          errors.push({ field: `holidays[${index}]`, message: 'must be a valid YYYY-MM-DD date' })
        }
      })
    }
  }
  return { valid: errors.length === 0, errors, warnings, rules: normalizeRules(input) }
}

/** Normalize transactions, dropping rows without a usable amount. */
export function normalizeTransactions(input) {
  const list = Array.isArray(input) ? input : []
  const transactions = []
  const skipped = []
  list.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      skipped.push({ index, reason: 'not-an-object' })
      return
    }
    const amount = toNumber(raw.amount)
    if (amount === null) {
      skipped.push({ index, id: String(raw.id ?? ''), reason: 'invalid-amount' })
      return
    }
    const date = parseDay(raw.date)
    transactions.push({
      id: String(raw.id ?? `T-${index + 1}`),
      amount,
      date: date ? date.key : '',
      dateMs: date ? date.ms : null,
      vendor: String(raw.vendor ?? '').trim(),
      employee: String(raw.employee ?? '').trim(),
      type: String(raw.type ?? '').trim(),
      invoiceId: String(raw.invoiceId ?? raw.invoice ?? '').trim(),
      index,
    })
  })
  return { transactions, skipped }
}

function duplicateInvoiceFindings(transactions) {
  const groups = new Map()
  for (const transaction of transactions) {
    let key
    if (transaction.invoiceId) {
      key = `invoice:${transaction.invoiceId.toLowerCase()}`
    } else if (transaction.date && transaction.vendor) {
      key = `vendor:${transaction.vendor.toLowerCase()}|${transaction.amount}|${transaction.date}`
    } else {
      continue
    }
    const group = groups.get(key) ?? []
    group.push(transaction)
    groups.set(key, group)
  }
  const findings = []
  for (const group of groups.values()) {
    if (group.length < 2) continue
    const first = group[0]
    findings.push({
      ruleId: 'duplicate-invoice',
      code: 'duplicate-invoice',
      severity: 'high',
      txnIds: group.map((transaction) => transaction.id),
      invoiceId: first.invoiceId || null,
      vendor: first.vendor || null,
      amount: first.amount,
      date: first.date || null,
      message: first.invoiceId
        ? `Possible duplicate invoice: invoice ${first.invoiceId} appears on ${group.length} transactions.`
        : `Possible duplicate invoice: ${group.length} transactions share vendor, amount and date.`,
    })
  }
  return findings
}

function splitFindings(transactions, rules) {
  if (rules.splitThreshold <= 0 || rules.splitWindowDays < 0 || rules.splitMinCount < 2) return []
  const groups = new Map()
  for (const transaction of transactions) {
    if (!transaction.vendor || transaction.dateMs === null || transaction.amount <= 0) continue
    const key = `${transaction.vendor.toLowerCase()}|${transaction.employee.toLowerCase()}`
    const group = groups.get(key) ?? []
    group.push(transaction)
    groups.set(key, group)
  }
  const findings = []
  const windowMs = rules.splitWindowDays * DAY_MS
  for (const group of groups.values()) {
    const sorted = [...group].sort((a, b) => a.dateMs - b.dateMs || a.index - b.index)
    let start = 0
    while (start < sorted.length) {
      const window = [sorted[start]]
      let end = start + 1
      while (end < sorted.length && sorted[end].dateMs - sorted[start].dateMs <= windowMs) {
        window.push(sorted[end])
        end += 1
      }
      const total = round2(window.reduce((sum, transaction) => sum + transaction.amount, 0))
      const qualifies = window.length >= rules.splitMinCount
        && window.every((transaction) => transaction.amount < rules.splitThreshold)
        && total >= rules.splitThreshold
      if (qualifies) {
        findings.push({
          ruleId: 'split-transaction',
          code: 'split-transaction',
          severity: 'high',
          txnIds: window.map((transaction) => transaction.id),
          vendor: window[0].vendor,
          employee: window[0].employee || null,
          total,
          threshold: rules.splitThreshold,
          windowDays: rules.splitWindowDays,
          message: `${window.length} transactions totalling ${total} fall within ${rules.splitWindowDays} day(s), each below the ${rules.splitThreshold} threshold.`,
        })
        start = end
      } else {
        start += 1
      }
    }
  }
  return findings
}

function scoreOf(findings) {
  let score = 0
  for (const finding of findings) score += SCORE_WEIGHTS[finding.severity] ?? 0
  return Math.min(100, score)
}

/**
 * Scan transactions for duplicate invoices, rounded amounts, weekend/holiday
 * dates, split payments, vendor/employee name matches and over-threshold
 * amounts. Returns `{ findings, score, summary }`; `score` is capped at 100.
 */
export function scanFraud(transactionsInput, rulesInput) {
  const rules = normalizeRules(rulesInput)
  const { transactions, skipped } = normalizeTransactions(transactionsInput)
  const findings = []

  findings.push(...duplicateInvoiceFindings(transactions))
  findings.push(...splitFindings(transactions, rules))

  for (const transaction of transactions) {
    if (
      rules.roundAmount
      && Number.isInteger(transaction.amount)
      && Math.abs(transaction.amount) >= rules.roundMinAmount
    ) {
      findings.push({
        ruleId: 'round-amount',
        code: 'round-amount',
        severity: 'low',
        txnIds: [transaction.id],
        amount: transaction.amount,
        message: `Rounded amount ${transaction.amount} is at or above the ${rules.roundMinAmount} review threshold.`,
      })
    }
    if (transaction.dateMs !== null) {
      if (rules.holidays.includes(transaction.date)) {
        findings.push({
          ruleId: 'holiday-transaction',
          code: 'holiday-transaction',
          severity: 'medium',
          txnIds: [transaction.id],
          date: transaction.date,
          message: `Transaction dated ${transaction.date} falls on a configured holiday.`,
        })
      } else {
        const dayOfWeek = new Date(transaction.dateMs).getUTCDay()
        if (rules.weekends && (dayOfWeek === 0 || dayOfWeek === 6)) {
          findings.push({
            ruleId: 'weekend-transaction',
            code: 'weekend-transaction',
            severity: 'medium',
            txnIds: [transaction.id],
            date: transaction.date,
            message: `Transaction dated ${transaction.date} falls on a weekend.`,
          })
        }
      }
    }
    if (rules.overThreshold > 0 && Math.abs(transaction.amount) > rules.overThreshold) {
      findings.push({
        ruleId: 'over-threshold',
        code: 'over-threshold',
        severity: 'medium',
        txnIds: [transaction.id],
        amount: transaction.amount,
        threshold: rules.overThreshold,
        message: `Transaction amount ${transaction.amount} exceeds the ${rules.overThreshold} threshold.`,
      })
    }
    if (
      rules.vendorEmployeeMatch
      && transaction.vendor
      && transaction.employee
      && normalizeName(transaction.vendor) === normalizeName(transaction.employee)
    ) {
      findings.push({
        ruleId: 'vendor-employee-match',
        code: 'vendor-employee-match',
        severity: 'high',
        txnIds: [transaction.id],
        vendor: transaction.vendor,
        employee: transaction.employee,
        message: `Vendor "${transaction.vendor}" matches employee "${transaction.employee}".`,
      })
    }
  }

  const summary = {
    total: findings.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    scanned: transactions.length,
    skipped: skipped.length,
    flaggedTransactions: new Set(findings.flatMap((finding) => finding.txnIds ?? [])).size,
    byCode: {},
  }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
    summary.byCode[finding.code] = (summary.byCode[finding.code] ?? 0) + 1
  }
  return { findings, score: scoreOf(findings), summary }
}

/** Severity weights used by `scanFraud`, exposed for documentation/tests. */
export const SCORE_WEIGHTS_BY_SEVERITY = Object.freeze({ ...SCORE_WEIGHTS })

export { SEVERITIES as SEVERITY_LEVELS }
