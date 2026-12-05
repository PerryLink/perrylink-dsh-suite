/**
 * Pure hash-chain audit logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 */

import crypto from 'node:crypto'

export const GENESIS_HASH = '0'.repeat(64)
export const CEF_VERSION = '0.1.0'

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function isRecord(value) {
  return Boolean(value)
    && typeof value === 'object'
    && !Array.isArray(value)
    && value.malformed !== true
}

function stableStringify(value) {
  if (value === undefined) return 'null'
  if (value === null || typeof value !== 'object') {
    const encoded = JSON.stringify(value)
    return encoded === undefined ? 'null' : encoded
  }
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const keys = Object.keys(value).sort()
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`
}

function normalizeDetail(value) {
  if (value === undefined || value === null) return {}
  if (Array.isArray(value)) return { items: value }
  if (typeof value === 'object') return value
  return { value }
}

function normalizeTimestamp(now) {
  if (now instanceof Date) {
    return Number.isFinite(now.getTime()) ? now.toISOString() : new Date().toISOString()
  }
  if (typeof now === 'number' && Number.isFinite(now)) return new Date(now).toISOString()
  if (typeof now === 'string' && now.trim()) {
    const parsed = Date.parse(now.trim())
    if (Number.isFinite(parsed)) return new Date(parsed).toISOString()
  }
  return new Date().toISOString()
}

/** SHA-256 over the canonical JSON of every field except `hash`. */
export function recordHash(record) {
  const source = isRecord(record) ? record : {}
  return crypto.createHash('sha256').update(stableStringify({
    seq: source.seq,
    ts: source.ts,
    type: source.type,
    actor: source.actor,
    action: source.action,
    target: source.target,
    detail: source.detail,
    prevHash: source.prevHash,
  })).digest('hex')
}

/**
 * Append one event. `prevHash` is the previous record's hash (or the genesis
 * hash) and `hash` covers this record's canonical fields.
 */
export function append(records, event, now) {
  const list = Array.isArray(records) ? records : []
  const clean = list.filter(isRecord)
  const last = clean[clean.length - 1]
  const prevHash = typeof last?.hash === 'string' && last.hash ? last.hash : GENESIS_HASH
  const lastSeq = Number.isInteger(last?.seq) && last.seq >= 0 ? last.seq : clean.length
  const source = event && typeof event === 'object' && !Array.isArray(event) ? event : {}
  const base = {
    seq: lastSeq + 1,
    ts: normalizeTimestamp(now),
    type: text(source.type) || 'event',
    actor: text(source.actor) || 'system',
    action: text(source.action) || 'unknown',
    target: text(source.target),
    detail: normalizeDetail(source.detail),
    prevHash,
  }
  const record = { ...base, hash: recordHash(base) }
  return { records: [...list, record], record }
}

/**
 * Walk the chain and report every break. The first record must be seq 1 with
 * the genesis prevHash; each later record must follow the previous hash.
 */
export function verifyChain(records) {
  const list = Array.isArray(records) ? records : []
  const problems = []
  let expectedPrev = GENESIS_HASH
  let expectedSeq = 1
  let lastHash = GENESIS_HASH
  let malformed = 0
  let brokenAt = null
  for (let index = 0; index < list.length; index += 1) {
    const record = list[index]
    if (!isRecord(record)) {
      malformed += 1
      if (brokenAt === null) brokenAt = index
      problems.push(`record ${index} is malformed`)
      continue
    }
    if (record.seq !== expectedSeq) {
      if (brokenAt === null) brokenAt = index
      problems.push(`record ${index} has seq ${String(record.seq)}, expected ${expectedSeq}`)
    }
    if (record.prevHash !== expectedPrev) {
      if (brokenAt === null) brokenAt = index
      problems.push(`record ${index} prevHash does not match the previous hash`)
    }
    if (record.hash !== recordHash(record)) {
      if (brokenAt === null) brokenAt = index
      problems.push(`record ${index} hash mismatch`)
    }
    if (typeof record.hash === 'string' && record.hash) lastHash = record.hash
    expectedPrev = typeof record.hash === 'string' && record.hash ? record.hash : expectedPrev
    expectedSeq = (Number.isInteger(record.seq) ? record.seq : expectedSeq) + 1
  }
  return {
    valid: problems.length === 0,
    count: list.length,
    malformed,
    lastHash,
    problems: problems.slice(0, 20),
    brokenAt,
  }
}

/** Return at most `limit` records from the end of the stream. */
export function tail(records, limit = 20) {
  const list = Array.isArray(records) ? records : []
  const number = Number(limit)
  const size = Number.isFinite(number) ? Math.trunc(number) : 20
  if (size <= 0) return []
  return list.slice(-Math.min(size, 1000))
}

function cefHeader(value) {
  return text(value)
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
}

function cefExtension(value) {
  return text(value)
    .replace(/\\/g, '\\\\')
    .replace(/=/g, '\\=')
    .replace(/\r?\n/g, ' ')
}

function severityOf(record) {
  const action = text(record?.action).toLowerCase()
  if (/deny|block|fail|error|revoke/.test(action)) return 8
  if (/warn|ask|review/.test(action)) return 6
  return 3
}

/** Render records as one CEF line each; malformed records are skipped. */
export function toCef(records) {
  const list = Array.isArray(records) ? records : records ? [records] : []
  const lines = []
  for (const record of list) {
    if (!isRecord(record)) continue
    const action = text(record.action) || 'unknown'
    const extension = [
      `rt=${cefExtension(record.ts)}`,
      `suser=${cefExtension(record.actor)}`,
      `act=${cefExtension(action)}`,
      `cs1Label=Target cs1=${cefExtension(record.target)}`,
      `cs2Label=Hash cs2=${cefExtension(record.hash)}`,
      `cn1Label=Seq cn1=${cefExtension(record.seq)}`,
    ].join(' ')
    lines.push(
      `CEF:0|PerryLink|dsh-audit-stream|${CEF_VERSION}|${cefHeader(record.type) || 'event'}|${cefHeader(action)}|${severityOf(record)}|${extension}`,
    )
  }
  return lines.join('\n')
}
