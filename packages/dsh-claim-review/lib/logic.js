/**
 * Pure claim-review logic. No DSH imports, no filesystem access.
 *
 * A claim is `{ id, type, amount, documents, diagnosis, dates }`. Rules are
 * plain data: required documents, allowed types, amount bounds, submission lag
 * and diagnosis patterns/whitelist. Every check is deterministic; dates are
 * compared as calendar days (UTC), never against "now".
 */

const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info']
const BLOCKING = new Set(['critical', 'high', 'medium'])
const DAY_MS = 86400000

export const DEFAULT_RULES = Object.freeze({
  requiredDocuments: [],
  allowedTypes: [],
  requireDiagnosis: true,
  diagnosisPatterns: [],
  diagnosisWhitelist: [],
  minAmount: 0,
  maxAmount: 0,
  maxSubmissionLagDays: 0,
})

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function stringList(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.map((entry) => String(entry ?? '').trim()).filter(Boolean))]
}

function nonNegative(value, fallback) {
  const number = toNumber(value)
  return number !== null && number >= 0 ? number : fallback
}

function parseDate(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(text)
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const date = new Date(Date.UTC(year, month - 1, day))
    if (
      date.getUTCFullYear() !== year
      || date.getUTCMonth() !== month - 1
      || date.getUTCDate() !== day
    ) return null
    return date
  }
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : date
}

function daysBetween(from, to) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

/** Normalize a rules object, dropping unknown fields and bad values. */
export function normalizeRules(input) {
  const rules = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  return {
    requiredDocuments: stringList(rules.requiredDocuments),
    allowedTypes: stringList(rules.allowedTypes),
    requireDiagnosis: rules.requireDiagnosis !== false,
    diagnosisPatterns: stringList(rules.diagnosisPatterns),
    diagnosisWhitelist: stringList(rules.diagnosisWhitelist),
    minAmount: nonNegative(rules.minAmount, 0),
    maxAmount: nonNegative(rules.maxAmount, 0),
    maxSubmissionLagDays: nonNegative(rules.maxSubmissionLagDays, 0),
  }
}

/** Normalize the documents array; string entries become `{ type, name }`. */
export function normalizeDocuments(input) {
  if (!Array.isArray(input)) return []
  return input
    .map((entry, index) => {
      if (typeof entry === 'string') {
        const value = entry.trim()
        return { type: value, name: value, code: '', index }
      }
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        return {
          type: String(entry.type ?? entry.kind ?? entry.code ?? entry.name ?? '').trim(),
          name: String(entry.name ?? entry.type ?? entry.kind ?? '').trim(),
          code: String(entry.code ?? '').trim(),
          index,
        }
      }
      return { type: '', name: '', code: '', index }
    })
    .filter((document) => document.type || document.name || document.code)
}

/** Normalize a claim into explicit, non-throwing values. */
export function normalizeClaim(input) {
  const claim = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const dates = claim.dates && typeof claim.dates === 'object' && !Array.isArray(claim.dates)
    ? claim.dates
    : {}
  return {
    id: String(claim.id ?? '').trim(),
    type: String(claim.type ?? '').trim(),
    amount: toNumber(claim.amount),
    diagnosis: String(claim.diagnosis ?? '').trim(),
    documents: normalizeDocuments(claim.documents),
    dates: {
      service: String(dates.service ?? '').trim(),
      submitted: String(dates.submitted ?? '').trim(),
    },
  }
}

function documentTokens(documents) {
  const tokens = new Set()
  for (const document of documents) {
    for (const value of [document.type, document.name, document.code]) {
      const token = String(value ?? '').trim().toLowerCase()
      if (token) tokens.add(token)
    }
  }
  return tokens
}

function countSeverities(findings) {
  const summary = { total: findings.length, critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  return summary
}

/**
 * Check one claim against normalized rules.
 *
 * Returns `{ claimId, ok, findings, summary }`. `ok` is false when at least one
 * critical/high/medium finding exists; low/info findings are advisory.
 */
export function checkClaim(claimInput, rulesInput) {
  const claim = normalizeClaim(claimInput)
  const rules = normalizeRules(rulesInput)
  const findings = []
  const add = (ruleId, severity, kind, message, extra = {}) => {
    findings.push({ ruleId, severity, kind, message, ...extra })
  }

  if (!claim.type) {
    add('type', 'medium', 'missing-type', 'Claim type is missing.')
  } else if (
    rules.allowedTypes.length > 0
    && !rules.allowedTypes.some((type) => type.toLowerCase() === claim.type.toLowerCase())
  ) {
    add('type', 'high', 'type-not-allowed', `Claim type "${claim.type}" is not in the allowed list.`, {
      type: claim.type,
      allowedTypes: rules.allowedTypes,
    })
  }

  const tokens = documentTokens(claim.documents)
  for (const required of rules.requiredDocuments) {
    if (!tokens.has(required.toLowerCase())) {
      add('materials', 'high', 'missing-document', `Required document is missing: ${required}.`, {
        document: required,
      })
    }
  }

  if (claim.amount === null) {
    add('amount', 'high', 'invalid-amount', 'Claim amount is missing or not a number.')
  } else {
    if (claim.amount < rules.minAmount) {
      add('amount', 'medium', 'amount-below-min', `Claim amount ${claim.amount} is below the minimum ${rules.minAmount}.`, {
        amount: claim.amount,
        minAmount: rules.minAmount,
      })
    }
    if (rules.maxAmount > 0 && claim.amount > rules.maxAmount) {
      add('amount', 'high', 'amount-above-max', `Claim amount ${claim.amount} exceeds the limit ${rules.maxAmount}.`, {
        amount: claim.amount,
        maxAmount: rules.maxAmount,
      })
    }
  }

  const service = parseDate(claim.dates.service)
  const submitted = parseDate(claim.dates.submitted)
  if (!claim.dates.service) {
    add('date', 'high', 'missing-date', 'Service date is missing.', { field: 'dates.service' })
  } else if (!service) {
    add('date', 'high', 'invalid-date', `Service date is not a valid date: ${claim.dates.service}.`, {
      field: 'dates.service',
      value: claim.dates.service,
    })
  }
  if (!claim.dates.submitted) {
    add('date', 'high', 'missing-date', 'Submission date is missing.', { field: 'dates.submitted' })
  } else if (!submitted) {
    add('date', 'high', 'invalid-date', `Submission date is not a valid date: ${claim.dates.submitted}.`, {
      field: 'dates.submitted',
      value: claim.dates.submitted,
    })
  }
  if (service && submitted) {
    if (service.getTime() > submitted.getTime()) {
      add('date', 'high', 'service-after-submission', 'Service date is after the submission date.', {
        service: claim.dates.service,
        submitted: claim.dates.submitted,
      })
    } else if (rules.maxSubmissionLagDays > 0) {
      const lag = daysBetween(service, submitted)
      if (lag > rules.maxSubmissionLagDays) {
        add('date', 'medium', 'late-submission', `Claim was submitted ${lag} days after service (limit ${rules.maxSubmissionLagDays}).`, {
          lagDays: lag,
          maxSubmissionLagDays: rules.maxSubmissionLagDays,
        })
      }
    }
  }

  if (!claim.diagnosis) {
    if (rules.requireDiagnosis) {
      add('diagnosis', 'high', 'missing-diagnosis', 'Diagnosis is missing.')
    }
  } else {
    if (rules.diagnosisWhitelist.length > 0) {
      const allowed = rules.diagnosisWhitelist.some(
        (entry) => entry.toLowerCase() === claim.diagnosis.toLowerCase(),
      )
      if (!allowed) {
        add('diagnosis', 'high', 'diagnosis-mismatch', `Diagnosis "${claim.diagnosis}" is not in the whitelist.`, {
          diagnosis: claim.diagnosis,
          diagnosisWhitelist: rules.diagnosisWhitelist,
        })
      }
    }
    if (rules.diagnosisPatterns.length > 0) {
      const invalid = []
      let matched = false
      for (const pattern of rules.diagnosisPatterns) {
        try {
          if (new RegExp(pattern, 'i').test(claim.diagnosis)) matched = true
        } catch {
          invalid.push(pattern)
        }
      }
      if (invalid.length > 0) {
        add('diagnosis', 'low', 'rule-error', `Invalid diagnosis pattern: ${invalid[0]}.`, { patterns: invalid })
      }
      if (!matched && invalid.length < rules.diagnosisPatterns.length) {
        add('diagnosis', 'high', 'diagnosis-mismatch', `Diagnosis "${claim.diagnosis}" does not match any allowed pattern.`, {
          diagnosis: claim.diagnosis,
          diagnosisPatterns: rules.diagnosisPatterns,
        })
      }
    }
  }

  const summary = countSeverities(findings)
  return {
    claimId: claim.id,
    ok: !findings.some((finding) => BLOCKING.has(finding.severity)),
    findings,
    summary,
  }
}

/**
 * Aggregate a list of claims. Malformed entries are counted, not thrown.
 *
 * `byType` is sorted by count (desc) then type name, so output is stable.
 */
export function summarizeClaims(input) {
  const claims = Array.isArray(input) ? input : []
  const byType = new Map()
  const seenIds = new Set()
  const duplicateIds = new Set()
  let malformed = 0
  let totalAmount = 0
  let amountCount = 0
  let missingDocuments = 0
  let missingDates = 0
  let diagnosisMissing = 0
  let from = null
  let to = null

  for (const raw of claims) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      malformed += 1
      continue
    }
    const claim = normalizeClaim(raw)
    if (claim.amount !== null) {
      totalAmount += claim.amount
      amountCount += 1
    }
    if (claim.documents.length === 0) missingDocuments += 1
    if (!claim.dates.service || !claim.dates.submitted) missingDates += 1
    if (!claim.diagnosis) diagnosisMissing += 1
    if (claim.id) {
      if (seenIds.has(claim.id)) duplicateIds.add(claim.id)
      else seenIds.add(claim.id)
    }
    const type = claim.type || 'unknown'
    const entry = byType.get(type) ?? { type, count: 0, amount: 0 }
    entry.count += 1
    if (claim.amount !== null) entry.amount = round2(entry.amount + claim.amount)
    byType.set(type, entry)
    for (const value of [claim.dates.service, claim.dates.submitted]) {
      const date = parseDate(value)
      if (!date) continue
      if (from === null || date < from) from = date
      if (to === null || date > to) to = date
    }
  }

  return {
    count: claims.length,
    malformed,
    totalAmount: round2(totalAmount),
    averageAmount: amountCount === 0 ? 0 : round2(totalAmount / amountCount),
    byType: [...byType.values()].sort((a, b) => b.count - a.count || a.type.localeCompare(b.type)),
    duplicateIds: [...duplicateIds].sort(),
    missingDocuments,
    missingDates,
    diagnosisMissing,
    dateRange: {
      from: from ? from.toISOString().slice(0, 10) : null,
      to: to ? to.toISOString().slice(0, 10) : null,
    },
  }
}
