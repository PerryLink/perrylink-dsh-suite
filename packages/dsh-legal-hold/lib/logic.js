/**
 * Pure legal-hold logic. No DSH imports, so `node --test` can run it without
 * an installed Harness.
 *
 * A hold is:
 *   { id, matter, custodians: [], sources: [], startedAt, releasedAt,
 *     status, notes }
 */

import crypto from 'node:crypto'

const STATUSES = ['active', 'released']

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function unique(values) {
  return [...new Set(values)]
}

function textList(value) {
  if (Array.isArray(value)) {
    return unique(value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean))
  }
  const single = text(value)
  return single ? [single] : []
}

function makeId(seed) {
  return `lh-${crypto.createHash('sha256').update(seed).digest('hex').slice(0, 10)}`
}

/**
 * Normalize a hold. Returns `null` when the required matter is missing.
 */
export function createHold(input) {
  if (!isPlainObject(input)) return null
  const matter = text(input.matter)
  if (!matter) return null
  const custodians = textList(input.custodians)
  const sources = textList(input.sources)
  const startedAt = text(input.startedAt) || new Date().toISOString()
  const status = STATUSES.includes(input.status) ? input.status : 'active'
  return {
    id: text(input.id) || makeId(`${matter}|${custodians.join(',')}|${startedAt}`),
    matter,
    custodians,
    sources,
    startedAt,
    releasedAt: status === 'released' ? text(input.releasedAt) || null : null,
    status,
    notes: text(input.notes),
  }
}

/**
 * Check whether a hold has the minimum facts needed to be workable: a matter,
 * at least one custodian, at least one source, and a valid start date.
 * Returns issues instead of throwing for malformed input.
 */
export function checkHold(hold) {
  if (!isPlainObject(hold)) {
    return {
      id: '',
      matter: '',
      status: '',
      ok: false,
      issueCount: 1,
      issues: [{ code: 'invalid-hold', field: 'hold', message: 'hold must be an object' }],
    }
  }
  const issues = []
  const matter = text(hold.matter)
  const startedAt = text(hold.startedAt)
  if (!matter) {
    issues.push({ code: 'missing-matter', field: 'matter', message: 'hold has no matter' })
  }
  if (textList(hold.custodians).length === 0) {
    issues.push({ code: 'missing-custodians', field: 'custodians', message: 'hold has no custodians' })
  }
  if (textList(hold.sources).length === 0) {
    issues.push({ code: 'missing-sources', field: 'sources', message: 'hold has no sources' })
  }
  if (!startedAt) {
    issues.push({ code: 'missing-startedAt', field: 'startedAt', message: 'hold has no start date' })
  } else if (Number.isNaN(Date.parse(startedAt))) {
    issues.push({ code: 'invalid-startedAt', field: 'startedAt', message: `start date is not a valid date: ${startedAt}` })
  }
  return {
    id: text(hold.id),
    matter,
    status: text(hold.status),
    ok: issues.length === 0,
    issueCount: issues.length,
    issues,
  }
}

/**
 * Release an active hold. Idempotent: an already released hold keeps its
 * original release time. A release note is appended, not overwritten.
 */
export function releaseHold(hold, input = {}) {
  const normalized = createHold(hold)
  if (!normalized) return null
  if (normalized.status === 'released') return normalized
  const releasedAt = text(input?.releasedAt) || new Date().toISOString()
  const extra = text(input?.notes)
  return {
    ...normalized,
    status: 'released',
    releasedAt,
    notes: extra
      ? (normalized.notes ? `${normalized.notes}; ${extra}` : extra)
      : normalized.notes,
  }
}

/**
 * Normalize a store (`{ version, holds }` or a bare array). Duplicate ids keep
 * the last record.
 */
export function normalizeStore(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.holds)
      ? input.holds
      : []
  const byId = new Map()
  for (const raw of source) {
    const hold = createHold(raw)
    if (hold) byId.set(hold.id, hold)
  }
  const version = Number.isInteger(input?.version) && input.version > 0 ? input.version : 1
  return { version, holds: [...byId.values()] }
}

/**
 * Filter and sort holds, newest start date first. `matter` is a
 * case-insensitive substring match; `custodian` and `status` are exact.
 */
export function listHolds(store, options = {}) {
  let holds = normalizeStore(store).holds
  const status = text(options.status)
  if (status) holds = holds.filter((hold) => hold.status === status)
  const matter = text(options.matter).toLowerCase()
  if (matter) holds = holds.filter((hold) => hold.matter.toLowerCase().includes(matter))
  const custodian = text(options.custodian).toLowerCase()
  if (custodian) {
    holds = holds.filter((hold) => hold.custodians.some((name) => name.toLowerCase() === custodian))
  }
  const rawLimit = Number(options.limit)
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(200, Math.trunc(rawLimit))
    : 50
  return holds
    .slice()
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt) || a.id.localeCompare(b.id))
    .slice(0, limit)
}
