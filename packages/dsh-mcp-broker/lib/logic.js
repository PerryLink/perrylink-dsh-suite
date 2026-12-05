/**
 * Pure MCP credential-lease ledger logic. No DSH imports and no filesystem or
 * secret-manager access: this is local bookkeeping, not credential issuance.
 */

import crypto from 'node:crypto'

export const DEFAULT_TTL_SECONDS = 900
export const MAX_TTL_SECONDS = 86400
export const LEASE_STATUSES = Object.freeze(['active', 'revoked', 'expired'])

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

function normalizeTimestamp(value) {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : ''
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value)
    return Number.isFinite(date.getTime()) ? date.toISOString() : ''
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value.trim())
    return Number.isFinite(parsed) ? new Date(parsed).toISOString() : ''
  }
  return ''
}

function currentIso(now) {
  return normalizeTimestamp(now) || new Date().toISOString()
}

export function normalizeScopes(value) {
  const source = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[,\s]+/)
      : []
  const seen = new Set()
  const scopes = []
  for (const item of source) {
    const scope = text(item)
    if (!scope || seen.has(scope)) continue
    seen.add(scope)
    scopes.push(scope)
  }
  return scopes
}

function normalizeStatus(value) {
  const status = text(value).toLowerCase()
  return LEASE_STATUSES.includes(status) ? status : 'revoked'
}

function normalizeLease(lease, index) {
  return {
    id: text(lease.id) || `lease-${index + 1}`,
    server: text(lease.server),
    scopes: normalizeScopes(lease.scopes),
    issuedAt: normalizeTimestamp(lease.issuedAt),
    expiresAt: normalizeTimestamp(lease.expiresAt),
    status: normalizeStatus(lease.status),
  }
}

/** Coerce anything into `{ leases: [...] }`; malformed entries are skipped. */
export function normalizeBroker(input) {
  let source = input
  if (typeof source === 'string') {
    try {
      source = JSON.parse(source)
    } catch {
      source = {}
    }
  }
  const rawLeases = Array.isArray(source)
    ? source
    : Array.isArray(source?.leases)
      ? source.leases
      : []
  const leases = []
  rawLeases.forEach((lease, index) => {
    if (!isPlainObject(lease)) return
    leases.push(normalizeLease(lease, index))
  })
  return { leases }
}

function normalizeTtl(value) {
  const ttl = Number(value)
  if (!Number.isFinite(ttl)) return DEFAULT_TTL_SECONDS
  return Math.min(MAX_TTL_SECONDS, Math.max(1, Math.trunc(ttl)))
}

/**
 * Append one active lease. Returns `{ ok, lease, broker }`; invalid requests
 * return `{ ok: false, error }` instead of throwing.
 */
export function issueLease(brokerInput, request, now) {
  const broker = normalizeBroker(brokerInput)
  const source = isPlainObject(request) ? request : {}

  const server = text(source.server)
  if (!server) {
    return { ok: false, error: 'server is required', lease: null, broker }
  }
  const scopes = normalizeScopes(source.scopes)
  if (scopes.length === 0) {
    return { ok: false, error: 'at least one scope is required', lease: null, broker }
  }

  const id = text(source.id) || `lease-${crypto.randomUUID()}`
  if (broker.leases.some((lease) => lease.id === id)) {
    return { ok: false, error: `lease ${id} already exists`, lease: null, broker }
  }

  const issuedAt = currentIso(now)
  const ttl = normalizeTtl(source.ttlSeconds ?? DEFAULT_TTL_SECONDS)
  const lease = {
    id,
    server,
    scopes,
    issuedAt,
    expiresAt: new Date(Date.parse(issuedAt) + ttl * 1000).toISOString(),
    status: 'active',
  }
  return {
    ok: true,
    error: '',
    lease,
    broker: { leases: [...broker.leases, lease] },
  }
}

/**
 * Revoke one lease by id (or by `{ id }`). Revoking twice is idempotent:
 * `ok` stays true and `changed` becomes false.
 */
export function revokeLease(brokerInput, request) {
  const broker = normalizeBroker(brokerInput)
  const source = typeof request === 'string' ? { id: request } : request
  const id = text(isPlainObject(source) ? source.id : '')
  if (!id) {
    return { ok: false, error: 'id is required', changed: false, lease: null, broker, note: '' }
  }

  const index = broker.leases.findIndex((lease) => lease.id === id)
  if (index === -1) {
    return { ok: false, error: `lease ${id} not found`, changed: false, lease: null, broker, note: '' }
  }

  const existing = broker.leases[index]
  if (existing.status === 'revoked') {
    return { ok: true, error: '', changed: false, lease: existing, broker, note: 'already revoked' }
  }

  const lease = { ...existing, status: 'revoked' }
  const leases = broker.leases.map((item, itemIndex) => (itemIndex === index ? lease : item))
  return { ok: true, error: '', changed: true, lease, broker: { leases }, note: '' }
}

function effectiveStatus(lease, nowMs) {
  if (lease.status === 'revoked') return 'revoked'
  if (lease.status === 'expired') return 'expired'
  const expiry = Date.parse(lease.expiresAt)
  if (!Number.isFinite(expiry) || expiry <= nowMs) return 'expired'
  return 'active'
}

/**
 * List leases with their effective status (stored status plus expiry), newest
 * first. Filters: `server`, `status`, and `includeExpired: false`.
 */
export function listLeases(brokerInput, filter, now) {
  const broker = normalizeBroker(brokerInput)
  const options = isPlainObject(filter) ? filter : {}
  const nowMs = Date.parse(currentIso(now))
  const serverFilter = text(options.server).toLowerCase()
  const statusFilter = text(options.status).toLowerCase()
  const includeExpired = options.includeExpired !== false

  const leases = broker.leases
    .map((lease) => {
      const status = effectiveStatus(lease, nowMs)
      return { ...lease, status, expired: status === 'expired' }
    })
    .filter((lease) => {
      if (serverFilter && lease.server.toLowerCase() !== serverFilter) return false
      if (statusFilter && lease.status !== statusFilter) return false
      if (!includeExpired && lease.status === 'expired') return false
      return true
    })
    .sort((left, right) => {
      const leftIssued = Date.parse(left.issuedAt) || 0
      const rightIssued = Date.parse(right.issuedAt) || 0
      if (leftIssued !== rightIssued) return rightIssued - leftIssued
      return compareText(left.id, right.id)
    })

  const counts = { active: 0, revoked: 0, expired: 0 }
  for (const lease of leases) counts[lease.status] += 1

  return {
    leases,
    total: leases.length,
    all: broker.leases.length,
    active: counts.active,
    revoked: counts.revoked,
    expired: counts.expired,
  }
}

/**
 * Check that a lease exists, is active and unexpired, optionally matches the
 * server, and covers every requested scope. `reason` is a stable code:
 * `ok`, `not_found`, `revoked`, `expired`, `server_mismatch`, `missing_scope`.
 */
export function validateLease(brokerInput, request, now) {
  const broker = normalizeBroker(brokerInput)
  const source = typeof request === 'string' ? { id: request } : request
  const normalized = isPlainObject(source) ? source : {}
  const id = text(normalized.id)
  const invalid = (reason, extra = {}) => ({
    valid: false,
    reason,
    lease: extra.lease ?? null,
    missingScopes: extra.missingScopes ?? [],
  })

  if (!id) return invalid('not_found')
  const lease = broker.leases.find((item) => item.id === id)
  if (!lease) return invalid('not_found')

  if (lease.status === 'revoked') return invalid('revoked', { lease })

  const nowMs = Date.parse(currentIso(now))
  if (effectiveStatus(lease, nowMs) === 'expired') return invalid('expired', { lease })

  const server = text(normalized.server)
  if (server && server.toLowerCase() !== lease.server.toLowerCase()) {
    return invalid('server_mismatch', { lease })
  }

  const required = normalizeScopes(normalized.scopes ?? normalized.scope)
  const missingScopes = required.filter(
    (scope) => !lease.scopes.includes('*') && !lease.scopes.includes(scope),
  )
  if (missingScopes.length > 0) return invalid('missing_scope', { lease, missingScopes })

  return { valid: true, reason: 'ok', lease, missingScopes: [] }
}
