import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_TTL_SECONDS,
  issueLease,
  listLeases,
  normalizeBroker,
  revokeLease,
  validateLease,
} from '../lib/logic.js'

const NOW = '2026-12-05T00:00:00.000Z'

function freshBroker() {
  return { leases: [] }
}

function issue(overrides = {}, broker = freshBroker(), now = NOW) {
  return issueLease(broker, {
    server: 'github',
    scopes: ['repo:read', 'repo:write'],
    id: 'lease-1',
    ...overrides,
  }, now)
}

test('issueLease appends an active lease with issued and expiry timestamps', () => {
  const result = issue()
  assert.equal(result.ok, true)
  assert.deepEqual(result.lease, {
    id: 'lease-1',
    server: 'github',
    scopes: ['repo:read', 'repo:write'],
    issuedAt: NOW,
    expiresAt: '2026-12-05T00:15:00.000Z',
    status: 'active',
  })
  assert.equal(result.broker.leases.length, 1)
})

test('issueLease defaults the TTL and clamps it to the supported range', () => {
  assert.equal(
    issue({ id: 'a' }).lease.expiresAt,
    new Date(Date.parse(NOW) + DEFAULT_TTL_SECONDS * 1000).toISOString(),
  )
  assert.equal(
    issue({ id: 'b', ttlSeconds: 0 }).lease.expiresAt,
    '2026-12-05T00:00:01.000Z',
  )
  assert.equal(
    issue({ id: 'c', ttlSeconds: 999999 }).lease.expiresAt,
    '2026-12-06T00:00:00.000Z',
  )
})

test('issueLease deduplicates scopes and generates an id when omitted', () => {
  const result = issue({ id: '', scopes: ['read', 'read', ' write '] })
  assert.deepEqual(result.lease.scopes, ['read', 'write'])
  assert.match(result.lease.id, /^lease-[0-9a-f-]{36}$/)
})

test('issueLease rejects missing server, empty scopes, and duplicate ids', () => {
  assert.equal(issue({ server: '' }).ok, false)
  assert.equal(issue({ scopes: [] }).ok, false)

  const first = issue()
  const duplicate = issue({}, first.broker)
  assert.equal(duplicate.ok, false)
  assert.match(duplicate.error, /already exists/)
  assert.equal(duplicate.broker.leases.length, 1)
})

test('revokeLease marks a lease revoked and is idempotent', () => {
  const first = issue()
  const revoked = revokeLease(first.broker, 'lease-1')
  assert.equal(revoked.ok, true)
  assert.equal(revoked.changed, true)
  assert.equal(revoked.lease.status, 'revoked')

  const again = revokeLease(revoked.broker, { id: 'lease-1' })
  assert.equal(again.ok, true)
  assert.equal(again.changed, false)
  assert.equal(again.note, 'already revoked')
})

test('revokeLease rejects an empty or unknown id', () => {
  const result = revokeLease(freshBroker(), { id: 'missing' })
  assert.equal(result.ok, false)
  assert.equal(result.changed, false)
  assert.match(result.error, /not found/)
  assert.equal(revokeLease(freshBroker(), {}).ok, false)
})

test('listLeases computes effective status and counts', () => {
  const active = issue({ id: 'active' })
  const expired = issueLease(active.broker, {
    server: 'github',
    scopes: ['read'],
    id: 'expired',
    ttlSeconds: 60,
  }, '2026-12-04T23:00:00.000Z')
  const revoked = revokeLease(expired.broker, 'active').broker
  const listed = listLeases(revoked, {}, NOW)

  assert.equal(listed.all, 2)
  assert.equal(listed.total, 2)
  assert.equal(listed.active, 0)
  assert.equal(listed.expired, 1)
  assert.equal(listed.revoked, 1)
  assert.deepEqual(listed.leases.map((lease) => lease.id), ['active', 'expired'])
  assert.equal(listed.leases[0].status, 'revoked')
  assert.equal(listed.leases[1].expired, true)
})

test('listLeases filters by server, status, and includeExpired', () => {
  const a = issue({ id: 'a', server: 'github' })
  const b = issueLease(a.broker, {
    server: 'gitlab',
    scopes: ['read'],
    id: 'b',
    ttlSeconds: 60,
  }, '2026-12-04T23:00:00.000Z')

  assert.deepEqual(listLeases(b.broker, { server: 'gitlab' }, NOW).leases.map((lease) => lease.id), ['b'])
  assert.deepEqual(listLeases(b.broker, { status: 'active' }, NOW).leases.map((lease) => lease.id), ['a'])
  assert.equal(listLeases(b.broker, { includeExpired: false }, NOW).total, 1)
})

test('validateLease accepts an active lease covering the requested scope', () => {
  const result = issue()
  const valid = validateLease(result.broker, {
    id: 'lease-1',
    server: 'github',
    scopes: ['repo:read'],
  }, NOW)
  assert.equal(valid.valid, true)
  assert.equal(valid.reason, 'ok')
  assert.deepEqual(valid.missingScopes, [])
})

test('validateLease supports wildcard scopes', () => {
  const result = issue({ id: 'wild', scopes: ['*'] })
  const valid = validateLease(result.broker, { id: 'wild', scopes: ['anything'] }, NOW)
  assert.equal(valid.valid, true)
})

test('validateLease rejects expired and revoked leases', () => {
  const result = issue({ ttlSeconds: 60 })
  const expired = validateLease(result.broker, { id: 'lease-1' }, '2026-12-05T01:00:00.000Z')
  assert.equal(expired.valid, false)
  assert.equal(expired.reason, 'expired')

  const revoked = revokeLease(result.broker, 'lease-1')
  const afterRevoke = validateLease(revoked.broker, { id: 'lease-1' }, NOW)
  assert.equal(afterRevoke.valid, false)
  assert.equal(afterRevoke.reason, 'revoked')
})

test('validateLease rejects a missing id, server mismatch, and missing scope', () => {
  const result = issue()
  assert.equal(validateLease(result.broker, {}, NOW).reason, 'not_found')
  assert.equal(validateLease(result.broker, { id: 'nope' }, NOW).reason, 'not_found')
  assert.equal(
    validateLease(result.broker, { id: 'lease-1', server: 'gitlab' }, NOW).reason,
    'server_mismatch',
  )
  const missing = validateLease(result.broker, { id: 'lease-1', scopes: ['admin'] }, NOW)
  assert.equal(missing.reason, 'missing_scope')
  assert.deepEqual(missing.missingScopes, ['admin'])
})

test('normalizeBroker tolerates malformed input and fails closed on unknown statuses', () => {
  assert.deepEqual(normalizeBroker(null), { leases: [] })
  assert.deepEqual(normalizeBroker('not json'), { leases: [] })

  const normalized = normalizeBroker({
    leases: [
      'junk',
      {
        id: 'hand-written',
        server: 7,
        scopes: 'read write',
        issuedAt: '2026-12-05',
        expiresAt: 'not-a-date',
        status: 'weird',
      },
    ],
  })
  assert.equal(normalized.leases.length, 1)
  assert.equal(normalized.leases[0].server, '7')
  assert.deepEqual(normalized.leases[0].scopes, ['read', 'write'])
  assert.equal(normalized.leases[0].status, 'revoked')
  assert.equal(normalized.leases[0].expiresAt, '')
})

test('leases survive a JSON round-trip through the broker shape', () => {
  const result = issue()
  const parsed = normalizeBroker(JSON.parse(JSON.stringify(result.broker)))
  assert.deepEqual(parsed, result.broker)
})
