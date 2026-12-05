/**
 * Pure sandbox-attestation logic. No DSH imports and no filesystem access, so
 * `node --test` runs standalone. The only inputs are caller-supplied snapshot
 * objects; environment values are hashed, never stored in the attestation.
 */

import crypto from 'node:crypto'

export const ATTESTATION_FIELDS = Object.freeze([
  'sandboxMode',
  'network',
  'filesystem',
  'allowedTools',
  'deniedTools',
  'envHash',
])

const HEX64 = /^[a-f0-9]{64}$/

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0
}

function normalizeStringList(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const items = []
  for (const item of value) {
    const entry = text(item)
    if (!entry || seen.has(entry)) continue
    seen.add(entry)
    items.push(entry)
  }
  return items.sort(compareText)
}

function canonicalize(value) {
  if (value === undefined) return null
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) {
    return value
      .map((item) => canonicalize(item))
      .sort((left, right) => compareText(JSON.stringify(left) ?? 'null', JSON.stringify(right) ?? 'null'))
  }
  const result = {}
  for (const key of Object.keys(value).sort(compareText)) {
    result[key] = canonicalize(value[key])
  }
  return result
}

/** Stable JSON: object keys and array items are sorted, so equal snapshots hash equally. */
export function canonicalJson(value) {
  return JSON.stringify(canonicalize(value))
}

export function sha256(value) {
  const data = Buffer.isBuffer(value) || value instanceof Uint8Array ? value : String(value ?? '')
  return crypto.createHash('sha256').update(data).digest('hex')
}

/** Hash an environment object without keeping its values. */
export function hashEnv(env) {
  return sha256(canonicalJson(isPlainObject(env) || Array.isArray(env) ? env : {}))
}

export function normalizeNetwork(value) {
  if (isPlainObject(value)) {
    return {
      mode: text(value.mode, 'unknown') || 'unknown',
      allow: normalizeStringList(value.allow),
      deny: normalizeStringList(value.deny),
    }
  }
  if (Array.isArray(value)) {
    return { mode: 'custom', allow: normalizeStringList(value), deny: [] }
  }
  return { mode: text(value, 'unknown') || 'unknown', allow: [], deny: [] }
}

export function normalizeFilesystem(value) {
  if (isPlainObject(value)) {
    return {
      mode: text(value.mode, 'unknown') || 'unknown',
      read: normalizeStringList(value.read),
      write: normalizeStringList(value.write),
    }
  }
  if (Array.isArray(value)) {
    return { mode: 'custom', read: normalizeStringList(value), write: [] }
  }
  return { mode: text(value, 'unknown') || 'unknown', read: [], write: [] }
}

export function unwrapAttestation(value) {
  if (
    isPlainObject(value)
    && isPlainObject(value.attestation)
    && typeof value.sandboxMode !== 'string'
  ) {
    return value.attestation
  }
  return value
}

/**
 * Coerce a snapshot into the six-field attestation shape. Bad input never
 * throws: missing values fall back to `unknown` / empty collections.
 */
export function normalizeAttestation(input) {
  const raw = isPlainObject(input) ? input : {}
  const explicitEnvHash = text(raw.envHash).toLowerCase()
  return {
    sandboxMode: text(raw.sandboxMode, 'unknown') || 'unknown',
    network: normalizeNetwork(raw.network),
    filesystem: normalizeFilesystem(raw.filesystem),
    allowedTools: normalizeStringList(raw.allowedTools),
    deniedTools: normalizeStringList(raw.deniedTools),
    envHash: explicitEnvHash || hashEnv(raw.env ?? {}),
  }
}

/** Build the canonical attestation, its exact canonical JSON, and its sha256. */
export function attest(config) {
  const attestation = normalizeAttestation(config)
  const canonical = canonicalJson(attestation)
  return { attestation, canonical, hash: sha256(canonical) }
}

function validateStringList(value, field, errors) {
  if (!Array.isArray(value)) {
    errors.push({ field, message: 'must be an array of strings' })
    return
  }
  value.forEach((item, index) => {
    if (typeof item !== 'string' || !item.trim()) {
      errors.push({ field: `${field}[${index}]`, message: 'must be a non-empty string' })
    }
  })
}

function validateSection(value, field, keys, errors) {
  if (!isPlainObject(value)) {
    errors.push({ field, message: 'must be an object' })
    return
  }
  if (typeof value.mode !== 'string' || !value.mode.trim()) {
    errors.push({ field: `${field}.mode`, message: 'must be a non-empty string' })
  }
  for (const key of keys) validateStringList(value[key], `${field}.${key}`, errors)
}

/**
 * Validate a raw attestation (or an `{ attestation }` envelope). Errors are
 * fatal; unknown keys and tool overlap are warnings.
 */
export function validateAttestation(input) {
  const value = unwrapAttestation(input)
  const errors = []
  const warnings = []
  if (!isPlainObject(value)) {
    return {
      valid: false,
      errors: [{ field: 'attestation', message: 'must be an object' }],
      warnings,
    }
  }

  if (typeof value.sandboxMode !== 'string' || !value.sandboxMode.trim()) {
    errors.push({ field: 'sandboxMode', message: 'must be a non-empty string' })
  }
  validateSection(value.network, 'network', ['allow', 'deny'], errors)
  validateSection(value.filesystem, 'filesystem', ['read', 'write'], errors)
  validateStringList(value.allowedTools, 'allowedTools', errors)
  validateStringList(value.deniedTools, 'deniedTools', errors)

  if (typeof value.envHash !== 'string' || !HEX64.test(value.envHash.trim().toLowerCase())) {
    errors.push({ field: 'envHash', message: 'must be a sha256 hex digest' })
  }

  for (const key of Object.keys(value)) {
    if (!ATTESTATION_FIELDS.includes(key)) {
      warnings.push({ field: key, message: 'unknown attestation field (ignored)' })
    }
  }

  if (Array.isArray(value.allowedTools) && Array.isArray(value.deniedTools)) {
    const denied = new Set(value.deniedTools.map((item) => String(item)))
    const overlap = value.allowedTools.filter((item) => denied.has(String(item)))
    if (overlap.length > 0) {
      warnings.push({
        field: 'deniedTools',
        message: `also present in allowedTools: ${overlap.join(', ')}`,
      })
    }
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Compare two attestations (raw or envelope) field by field. `changed` holds
 * the six top-level field names; `details` keeps normalized before/after values.
 */
export function drift(baselineInput, currentInput) {
  const baselineRaw = unwrapAttestation(baselineInput)
  const currentRaw = unwrapAttestation(currentInput)
  const baseline = normalizeAttestation(baselineRaw)
  const current = normalizeAttestation(currentRaw)
  const baselineCheck = validateAttestation(baselineRaw)
  const currentCheck = validateAttestation(currentRaw)

  const details = []
  for (const field of ATTESTATION_FIELDS) {
    if (canonicalJson(baseline[field]) !== canonicalJson(current[field])) {
      details.push({ field, before: baseline[field], after: current[field] })
    }
  }

  return {
    changed: details.map((detail) => detail.field),
    count: details.length,
    drifted: details.length > 0,
    details,
    baselineValid: baselineCheck.valid,
    currentValid: currentCheck.valid,
    baselineErrors: baselineCheck.errors,
    currentErrors: currentCheck.errors,
  }
}
