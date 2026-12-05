/**
 * Pure retention-planning logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 *
 * Policy shape:
 *   { rules: [{ id, match: { type?, olderThanDays? },
 *               action: 'delete' | 'redact' | 'keep' }] }
 *
 * The first matching rule wins. Records without a parseable timestamp never
 * match an `olderThanDays` rule. `applyPlan` returns a new array and never
 * writes files.
 */

export const REDACT_MARKER = '[REDACTED]'

export const DEFAULT_RULES = Object.freeze({ rules: [] })

const ACTIONS = new Set(['delete', 'redact', 'keep'])
const DAY_MS = 86_400_000

const KEEP_FIELDS = new Set([
  'id',
  'recordId',
  'type',
  'kind',
  'ts',
  'timestamp',
  'createdAt',
  'time',
  'tags',
  'tenantId',
  'workspace',
])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function cloneValue(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value
  if (seen.has(value)) return '[circular]'
  if (Array.isArray(value)) {
    const output = []
    seen.set(value, output)
    for (const item of value) output.push(cloneValue(item, seen))
    return output
  }
  const output = {}
  seen.set(value, output)
  for (const [key, item] of Object.entries(value)) output[key] = cloneValue(item, seen)
  return output
}

function normalizeTypes(value) {
  if (value === undefined || value === null || value === '' || value === '*') return []
  const list = Array.isArray(value) ? value : [value]
  return [...new Set(list.map((item) => String(item).trim().toLowerCase()).filter(Boolean))]
}

/**
 * Normalize rules from `{ rules: [...] }` or a bare array. Invalid actions
 * fall back to `keep`; invalid day thresholds become "no age limit".
 */
export function normalizeRules(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.rules)
      ? input.rules
      : []
  return source
    .filter((rule) => isPlainObject(rule))
    .map((rule, index) => {
      const match = isPlainObject(rule.match) ? rule.match : rule
      const days = Number(match.olderThanDays)
      return {
        id: String(rule.id ?? `rule-${index + 1}`),
        match: {
          types: normalizeTypes(match.type ?? match.types),
          olderThanDays: Number.isFinite(days) && days >= 0 ? days : null,
        },
        action: ACTIONS.has(rule.action) ? rule.action : 'keep',
      }
    })
}

/**
 * Parse a timestamp from an ISO string, epoch seconds, epoch milliseconds, or
 * Date. Returns null when the value cannot be interpreted.
 */
export function toTime(value) {
  if (value instanceof Date) {
    const time = value.getTime()
    return Number.isFinite(time) ? time : null
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null
    return value > 0 && value < 1e11 ? value * 1000 : value
  }
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return null
    if (/^\d+(?:\.\d+)?$/.test(text)) {
      const number = Number(text)
      return number > 0 && number < 1e11 ? number * 1000 : number
    }
    const time = Date.parse(text)
    return Number.isFinite(time) ? time : null
  }
  return null
}

function recordMeta(record, index) {
  if (!isPlainObject(record)) {
    return { id: `record-${index + 1}`, type: '', created: null }
  }
  const created = record.ts ?? record.timestamp ?? record.createdAt ?? record.time ?? record.date
  return {
    id: String(record.id ?? record.recordId ?? `record-${index + 1}`),
    type: String(record.type ?? record.kind ?? record.category ?? '').trim().toLowerCase(),
    created: toTime(created),
  }
}

function matchesRule(rule, type, ageDays) {
  const typeOk = rule.match.types.length === 0 || (type !== '' && rule.match.types.includes(type))
  if (!typeOk) return false
  if (rule.match.olderThanDays === null) return true
  return ageDays >= rule.match.olderThanDays
}

function ageInDays(created, nowMs) {
  if (created === null || nowMs === null) return -1
  return Math.max(0, Math.round(((nowMs - created) / DAY_MS) * 100) / 100)
}

/**
 * Split records into toDelete, toRedact, and keep. `now` accepts a Date,
 * epoch number, or ISO string; it defaults to the current time, so pass it
 * explicitly for deterministic plans. Unknown ages are reported as -1.
 */
export function planForget(recordsInput, rulesInput, now) {
  const records = Array.isArray(recordsInput) ? recordsInput : []
  const rules = normalizeRules(rulesInput)
  const nowMs = now === undefined ? Date.now() : toTime(now)

  const toDelete = []
  const toRedact = []
  const keep = []
  let malformed = 0

  records.forEach((record, index) => {
    if (!isPlainObject(record)) malformed += 1
    const meta = recordMeta(record, index)
    const ageDays = ageInDays(meta.created, nowMs)
    const rule = rules.find((candidate) => matchesRule(candidate, meta.type, ageDays)) ?? null
    const action = rule?.action ?? 'keep'
    let reason = rule ? `matched rule ${rule.id}` : 'no rule matched'
    if (!rule && ageDays < 0) reason = 'no parseable timestamp; kept'
    const entry = {
      index,
      id: meta.id,
      type: meta.type,
      ageDays,
      action,
      ruleId: rule?.id ?? '',
      reason,
    }
    if (action === 'delete') toDelete.push(entry)
    else if (action === 'redact') toRedact.push(entry)
    else keep.push(entry)
  })

  return {
    toDelete,
    toRedact,
    keep,
    counts: {
      total: records.length,
      delete: toDelete.length,
      redact: toRedact.length,
      keep: keep.length,
    },
    rules: rules.length,
    malformed,
  }
}

function planEntries(plan) {
  if (Array.isArray(plan)) return plan.filter((entry) => isPlainObject(entry))
  if (!isPlainObject(plan)) return []
  const entries = []
  for (const [key, action] of [['toDelete', 'delete'], ['toRedact', 'redact']]) {
    const list = Array.isArray(plan[key]) ? plan[key] : []
    for (const entry of list) {
      if (isPlainObject(entry)) entries.push({ ...entry, action: entry.action ?? action })
    }
  }
  return entries
}

function resolveIndex(entry, records) {
  const index = Number(entry.index)
  if (Number.isInteger(index) && index >= 0 && index < records.length) return index
  if (entry.id !== undefined) {
    const id = String(entry.id)
    return records.findIndex((record) => isPlainObject(record) && String(record.id ?? record.recordId ?? '') === id)
  }
  return -1
}

/**
 * Replace all non-metadata fields with `[REDACTED]` and record which fields
 * were removed. Metadata fields such as id, type, timestamp, tags, and tenant
 * are preserved.
 */
export function redactRecord(record) {
  if (!isPlainObject(record)) return REDACT_MARKER
  const output = {}
  const redactedFields = []
  for (const [key, value] of Object.entries(record)) {
    if (KEEP_FIELDS.has(key)) {
      output[key] = cloneValue(value)
      continue
    }
    output[key] = REDACT_MARKER
    redactedFields.push(key)
  }
  output.redacted = true
  output.redactedFields = redactedFields.sort()
  return output
}

/**
 * Return a new records array with planned deletions removed and planned
 * redactions rewritten. The input records and the plan are not mutated.
 * Entries may reference a record by `index` or by `id`; delete wins over
 * redact when both target the same record.
 */
export function applyPlan(recordsInput, planInput) {
  const records = Array.isArray(recordsInput) ? recordsInput : []
  const actions = new Map()
  for (const entry of planEntries(planInput)) {
    const index = resolveIndex(entry, records)
    if (index < 0) continue
    if (entry.action === 'delete') actions.set(index, 'delete')
    else if (entry.action === 'redact' && !actions.has(index)) actions.set(index, 'redact')
  }

  const output = []
  records.forEach((record, index) => {
    const action = actions.get(index)
    if (action === 'delete') return
    if (action === 'redact') output.push(redactRecord(record))
    else output.push(cloneValue(record))
  })
  return output
}

/**
 * Parse a records file body: a JSON array, `{ records: [...] }`, one JSON
 * object, or JSONL. Unparseable JSONL lines become null so callers can count
 * them as malformed instead of dropping the whole file.
 */
export function parseRecordsText(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (!trimmed) return []

  try {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed)) return parsed
    if (isPlainObject(parsed) && Array.isArray(parsed.records)) return parsed.records
    if (isPlainObject(parsed)) return [parsed]
    return []
  } catch {
    // Not one JSON document; try JSONL below.
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
}
