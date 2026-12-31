import test from 'node:test'
import assert from 'node:assert/strict'
import {
  auditRecord,
  bind,
  check,
  listIdentities,
  normalizeRegistry,
} from '../lib/logic.js'

const NOW = '2026-12-05T00:00:00.000Z'

test('bind creates an agent with normalized scopes, tools, and expiry', () => {
  const registry = bind(null, {
    agentId: 'reviewer',
    identity: 'alice@example.com',
    scopes: ['repo:read', ' repo:read ', ''],
    tools: ['read', 'grep'],
    expiresAt: '2027-01-01T00:00:00Z',
  })
  assert.deepEqual(registry.agents.reviewer, {
    identity: 'alice@example.com',
    scopes: ['repo:read'],
    tools: ['read', 'grep'],
    expiresAt: '2027-01-01T00:00:00.000Z',
  })
  assert.equal(normalizeRegistry(null).agents && Object.keys(normalizeRegistry(null).agents).length, 0)
})

test('bind updates partially and never mutates the input registry', () => {
  const base = { agents: {} }
  const first = bind(base, {
    agentId: 'a',
    identity: 'A',
    scopes: ['one'],
    tools: ['read'],
    expiresAt: '2027-01-01T00:00:00Z',
  })
  assert.deepEqual(base, { agents: {} })
  const second = bind(first, { agentId: 'a', scopes: ['two'] })
  assert.deepEqual(second.agents.a.scopes, ['two'])
  assert.equal(second.agents.a.identity, 'A')
  assert.deepEqual(second.agents.a.tools, ['read'])
  assert.equal(second.agents.a.expiresAt, '2027-01-01T00:00:00.000Z')
  const third = bind(second, { agentId: 'a', expiresAt: null })
  assert.equal(third.agents.a.expiresAt, null)
})

test('bind rejects a missing agent id and an invalid expiry', () => {
  assert.throws(() => bind(null, { identity: 'nobody' }), /agentId/)
  assert.throws(() => bind(null, { agentId: 'a', expiresAt: 'not-a-date' }), /invalid expiresAt/)
})

test('check allows matching tools and scopes, including wildcards', () => {
  const registry = bind(null, {
    agentId: 'worker',
    scopes: ['repo:read'],
    tools: ['db_*', 'read'],
  })
  assert.equal(check(registry, { agentId: 'worker', tool: 'db_query', scope: 'repo:read', now: NOW }).decision, 'allow')
  assert.equal(check(registry, { agentId: 'worker', tool: 'read', now: NOW }).decision, 'allow')
  assert.equal(check(registry, { agentId: 'worker', now: NOW }).decision, 'allow')

  const admin = bind(null, { agentId: 'admin', tools: ['*'], scopes: ['*'] })
  assert.equal(check(admin, { agentId: 'admin', tool: 'anything', scope: 'any:scope', now: NOW }).decision, 'allow')
})

test('check denies unknown agents, tools, and scopes with reasons', () => {
  const registry = bind(null, { agentId: 'worker', scopes: ['repo:read'], tools: ['read'] })
  const unknown = check(registry, { agentId: 'ghost', tool: 'read', now: NOW })
  assert.equal(unknown.decision, 'deny')
  assert.equal(unknown.reason, 'unknown-agent')
  const tool = check(registry, { agentId: 'worker', tool: 'write', now: NOW })
  assert.equal(tool.decision, 'deny')
  assert.equal(tool.reason, 'tool-not-allowed')
  const scope = check(registry, { agentId: 'worker', scope: 'repo:write', now: NOW })
  assert.equal(scope.decision, 'deny')
  assert.equal(scope.reason, 'scope-not-allowed')
  assert.equal(check(registry, { now: NOW }).reason, 'missing-agent-id')
})

test('check fails closed on expired and invalid expiries', () => {
  const past = bind(null, { agentId: 'past', tools: ['read'], expiresAt: '2026-12-04T23:59:59Z' })
  const pastResult = check(past, { agentId: 'past', tool: 'read', now: NOW })
  assert.equal(pastResult.decision, 'expired')
  assert.equal(pastResult.allowed, false)
  assert.equal(pastResult.reason, 'expired')

  const edge = bind(null, { agentId: 'edge', expiresAt: NOW })
  assert.equal(check(edge, { agentId: 'edge', now: NOW }).decision, 'expired')

  const broken = { agents: { broken: { tools: ['read'], expiresAt: 'not-a-date' } } }
  assert.equal(check(broken, { agentId: 'broken', tool: 'read', now: NOW }).reason, 'invalid-expiry')
})

test('listIdentities sorts by id and marks expired agents', () => {
  const registry = {
    agents: {
      zeta: { identity: 'Z', scopes: ['s'], tools: ['t'], expiresAt: '2027-01-01T00:00:00Z' },
      alpha: { identity: 'A', scopes: [], tools: [], expiresAt: '2026-01-01T00:00:00Z' },
    },
  }
  const identities = listIdentities(registry, NOW)
  assert.deepEqual(identities.map((agent) => agent.agentId), ['alpha', 'zeta'])
  assert.equal(identities[0].expired, true)
  assert.equal(identities[1].expired, false)
  assert.equal(identities[1].identity, 'Z')
})

test('auditRecord is stable and normalizeRegistry drops bad entries', () => {
  const record = auditRecord({
    agentId: 'a',
    tool: 'read',
    scope: 'repo:read',
    decision: 'deny',
    reason: 'tool-not-allowed',
    expiresAt: null,
  }, '2026-12-05T00:00:00Z')
  assert.deepEqual(record, {
    ts: '2026-12-05T00:00:00Z',
    agentId: 'a',
    tool: 'read',
    scope: 'repo:read',
    decision: 'deny',
    allowed: false,
    reason: 'tool-not-allowed',
    expiresAt: null,
  })

  const normalized = normalizeRegistry({
    agents: {
      good: { identity: 'G', scopes: 'not-an-array', tools: [' read '], expiresAt: 'bad' },
      bad: null,
      '': { tools: ['x'] },
    },
  })
  assert.deepEqual(Object.keys(normalized.agents), ['good'])
  assert.deepEqual(normalized.agents.good.scopes, [])
  assert.deepEqual(normalized.agents.good.tools, ['read'])
  assert.equal(normalized.agents.good.expiresAt, 'bad')
})
