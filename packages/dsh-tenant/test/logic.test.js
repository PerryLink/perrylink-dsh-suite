import test from 'node:test'
import assert from 'node:assert/strict'
import {
  bindTenant,
  checkTenant,
  isAbsolutePath,
  isWithinRoot,
  listTenants,
  normalizePath,
  normalizeRegistry,
  usageSummary,
} from '../lib/logic.js'

const registry = {
  tenants: {
    'tenant-a': {
      name: 'Alpha',
      plan: 'pro',
      workspaceRoot: 'D:/work/tenant-a',
      limits: { maxAgents: 2, maxTokensPerDay: 1000 },
      agents: ['agent-1'],
    },
    'tenant-b': {
      name: 'Beta',
      plan: 'free',
      workspaceRoot: '/srv/tenant-b',
      limits: { maxAgents: 1, maxTokensPerDay: 0 },
    },
  },
}

test('normalizeRegistry accepts a map or an array and fills defaults', () => {
  const fromMap = normalizeRegistry(registry)
  assert.equal(fromMap.tenants['tenant-a'].name, 'Alpha')
  assert.deepEqual(fromMap.tenants['tenant-a'].agents, ['agent-1'])

  const fromArray = normalizeRegistry({
    tenants: [
      { id: 't1', workspaceRoot: '/srv/t1' },
      { name: 'missing id' },
      null,
    ],
  })
  assert.deepEqual(Object.keys(fromArray.tenants), ['t1'])
  assert.equal(fromArray.tenants.t1.plan, 'standard')
  assert.deepEqual(fromArray.tenants.t1.limits, { maxAgents: 0, maxTokensPerDay: 0 })
  assert.equal(fromArray.tenants.t1.workspaceRoot, '/srv/t1')
})

test('bindTenant returns a new registry without mutating the input', () => {
  const result = bindTenant(registry, { tenantId: 'tenant-a', agentId: 'agent-2' })
  assert.equal(result.ok, true)
  assert.equal(result.code, 'bound')
  assert.deepEqual(result.tenant.agents, ['agent-1', 'agent-2'])
  assert.deepEqual(registry.tenants['tenant-a'].agents, ['agent-1'])
  assert.notEqual(result.registry, registry)
})

test('bindTenant denies unknown tenants and missing agent ids', () => {
  const unknown = bindTenant(registry, { tenantId: 'nope', agentId: 'agent-9' })
  assert.equal(unknown.ok, false)
  assert.equal(unknown.code, 'unknown-tenant')

  const noAgent = bindTenant(registry, { tenantId: 'tenant-a' })
  assert.equal(noAgent.ok, false)
  assert.equal(noAgent.code, 'invalid-agent')

  const noTenant = bindTenant(registry, { agentId: 'agent-9' })
  assert.equal(noTenant.code, 'invalid-tenant')
})

test('bindTenant enforces maxAgents but treats a re-bind as idempotent', () => {
  const second = bindTenant(registry, { tenantId: 'tenant-a', agentId: 'agent-2' })
  assert.equal(second.ok, true)

  const third = bindTenant(second.registry, { tenantId: 'tenant-a', agentId: 'agent-3' })
  assert.equal(third.ok, false)
  assert.equal(third.code, 'agent-limit')

  const again = bindTenant(second.registry, { tenantId: 'tenant-a', agentId: 'agent-1' })
  assert.equal(again.ok, true)
  assert.equal(again.alreadyBound, true)
  assert.equal(again.tenant.agents.length, 2)
})

test('bindTenant denies an agent already bound to another tenant', () => {
  const result = bindTenant(registry, { tenantId: 'tenant-b', agentId: 'agent-1' })
  assert.equal(result.ok, false)
  assert.equal(result.code, 'agent-bound-elsewhere')
})

test('checkTenant allows a bound agent inside its workspace', () => {
  const result = checkTenant(registry, {
    tenantId: 'tenant-a',
    agentId: 'agent-1',
    resource: 'D:\\work\\tenant-a\\notes\\today.md',
  })
  assert.equal(result.allowed, true)
  assert.equal(result.decision, 'allow')
  assert.equal(result.code, 'allow')
})

test('checkTenant denies path escapes and prefix look-alikes', () => {
  const escape = checkTenant(registry, {
    tenantId: 'tenant-a',
    agentId: 'agent-1',
    resource: '../../etc/passwd',
  })
  assert.equal(escape.allowed, false)
  assert.equal(escape.code, 'resource-outside-workspace')

  const lookAlike = checkTenant(registry, {
    tenantId: 'tenant-a',
    agentId: 'agent-1',
    resource: 'D:/work/tenant-ab/file.txt',
  })
  assert.equal(lookAlike.allowed, false)
  assert.equal(lookAlike.code, 'resource-outside-workspace')
})

test('checkTenant denies unbound and cross-tenant agents', () => {
  const unbound = checkTenant(registry, { tenantId: 'tenant-a', agentId: 'agent-9' })
  assert.equal(unbound.allowed, false)
  assert.equal(unbound.code, 'agent-unbound')

  const cross = checkTenant(registry, { tenantId: 'tenant-b', agentId: 'agent-1' })
  assert.equal(cross.allowed, false)
  assert.equal(cross.code, 'cross-tenant')
})

test('listTenants is sorted and reports agent counts', () => {
  const tenants = listTenants(registry)
  assert.deepEqual(tenants.map((tenant) => tenant.id), ['tenant-a', 'tenant-b'])
  assert.equal(tenants[0].agentCount, 1)
  assert.equal(tenants[0].maxTokensPerDay, 1000)
  assert.equal(tenants[1].agentCount, 0)
})

test('usageSummary aggregates checks, tokens, malformed, and unknown records', () => {
  const summary = usageSummary(registry, [
    { action: 'bind', tenantId: 'tenant-a', agentId: 'agent-2' },
    { action: 'check', tenantId: 'tenant-a', agentId: 'agent-1', allowed: true, tokens: 250 },
    { action: 'check', tenantId: 'tenant-a', agentId: 'agent-1', allowed: false, tokens: 50 },
    { action: 'check', tenantId: 'ghost', allowed: true },
    { malformed: true, raw: 'not json' },
  ])
  const alpha = summary.byTenant.find((entry) => entry.tenantId === 'tenant-a')
  assert.equal(summary.total, 2)
  assert.equal(summary.malformed, 1)
  assert.equal(summary.unknown, 1)
  assert.equal(alpha.binds, 1)
  assert.equal(alpha.checks, 2)
  assert.equal(alpha.allow, 1)
  assert.equal(alpha.deny, 1)
  assert.equal(alpha.tokens, 300)
  assert.equal(alpha.tokensPercent, 30)

  const filtered = usageSummary(registry, [], { tenantId: 'tenant-b' })
  assert.deepEqual(filtered.byTenant.map((entry) => entry.tenantId), ['tenant-b'])
})

test('path helpers handle roots, UNC paths, and dot segments', () => {
  assert.equal(normalizePath('D:\\work\\tenant-a\\..\\..\\x'), 'D:/x')
  assert.equal(normalizePath('//server/share/a/../b'), '//server/share/b')
  assert.equal(isWithinRoot('/', '/etc/passwd'), true)
  assert.equal(isWithinRoot('D:/work/tenant-a', 'D:/work/tenant-a'), true)
  assert.equal(isWithinRoot('D:/work/tenant-a', 'D:/work/tenant-ab'), false)
  assert.equal(isAbsolutePath('C:\\work'), true)
  assert.equal(isAbsolutePath('notes/today.md'), false)
})
