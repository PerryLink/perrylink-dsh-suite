/**
 * Pure tenant-registry logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 *
 * Registry shape:
 *   { version: 1, tenants: { [id]: { name, plan, workspaceRoot,
 *       limits: { maxAgents, maxTokensPerDay }, agents: [agentId] } } }
 *
 * `maxAgents` and `maxTokensPerDay` use 0 to mean "no limit". All functions
 * tolerate malformed registries and return deny decisions instead of throwing
 * for expected bad data.
 */

export const DEFAULT_REGISTRY = Object.freeze({
  version: 1,
  tenants: {},
})

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function nonNegativeInt(value, fallback = 0) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(0, Math.floor(number))
}

function limitValue(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(0, Math.floor(number))
}

export function normalizeLimits(input) {
  const limits = isPlainObject(input) ? input : {}
  return {
    maxAgents: limitValue(limits.maxAgents, 0),
    maxTokensPerDay: limitValue(limits.maxTokensPerDay, 0),
  }
}

/**
 * Normalize a registry from either an object map or an array of tenants.
 * Unknown tenants are dropped; names, plans, and agent ids become strings.
 */
export function normalizeRegistry(input) {
  const source = isPlainObject(input) ? input : {}
  const entries = []
  if (Array.isArray(source.tenants)) {
    for (const tenant of source.tenants) {
      if (!isPlainObject(tenant)) continue
      entries.push([tenant.id, tenant])
    }
  } else if (isPlainObject(source.tenants)) {
    entries.push(...Object.entries(source.tenants))
  }

  const tenants = {}
  for (const [key, raw] of entries) {
    if (!isPlainObject(raw)) continue
    const id = String(raw.id ?? key ?? '').trim()
    if (!id) continue
    const agents = Array.isArray(raw.agents) ? raw.agents : []
    tenants[id] = {
      id,
      name: String(raw.name ?? id),
      plan: String(raw.plan ?? 'standard'),
      workspaceRoot: typeof raw.workspaceRoot === 'string' ? raw.workspaceRoot.trim() : '',
      limits: normalizeLimits(raw.limits),
      agents: [...new Set(agents.map(String).map((agent) => agent.trim()).filter(Boolean))],
    }
  }
  return { version: Number(source.version ?? 1) || 1, tenants }
}

/**
 * Collapse `.`/`..` segments and unify separators without touching the
 * filesystem. Windows drive letters are upper-cased; UNC roots are preserved.
 */
export function normalizePath(value) {
  if (typeof value !== 'string') return ''
  const raw = value.trim()
  if (!raw) return ''
  let path = raw.replace(/\\/g, '/')
  let drive = ''
  const driveMatch = /^([A-Za-z]):/.exec(path)
  if (driveMatch) {
    drive = `${driveMatch[1].toUpperCase()}:`
    path = path.slice(2)
  }
  const unc = path.startsWith('//')
  const absolute = Boolean(drive) || unc || path.startsWith('/')
  const parts = []
  for (const segment of path.split('/')) {
    if (!segment || segment === '.') continue
    if (segment === '..') {
      if (parts.length > 0 && parts[parts.length - 1] !== '..') parts.pop()
      else if (!absolute) parts.push('..')
      continue
    }
    parts.push(segment)
  }
  if (absolute) {
    if (unc) return `${drive}//${parts.join('/')}`
    return `${drive}/${parts.join('/')}`
  }
  return parts.join('/') || '.'
}

export function isAbsolutePath(value) {
  if (typeof value !== 'string') return false
  const raw = value.trim()
  return raw.startsWith('/') || raw.startsWith('\\') || /^[A-Za-z]:[\\/]/.test(raw) || raw.startsWith('//')
}

/**
 * True when `target` is the root itself or a descendant of it. A string
 * prefix is not enough: `/work/tenant-a` must not contain `/work/tenant-ab`.
 */
export function isWithinRoot(root, target) {
  const base = normalizePath(root)
  const value = normalizePath(target)
  if (!base || !value) return false
  if (base === value) return true
  const prefix = base === '/' ? '/' : base.endsWith('/') ? base : `${base}/`
  return value.startsWith(prefix)
}

export function findTenantForAgent(registryInput, agentId) {
  const registry = normalizeRegistry(registryInput)
  const id = String(agentId ?? '').trim()
  if (!id) return []
  return Object.values(registry.tenants)
    .filter((tenant) => tenant.agents.includes(id))
    .map((tenant) => tenant.id)
    .sort()
}

function resolveResource(workspaceRoot, resource) {
  if (isAbsolutePath(resource)) return resource
  return `${workspaceRoot.replace(/[\\/]+$/, '')}/${resource}`
}

function decision(tenantId, agentId, resource, allowed, code, reason) {
  return {
    tenantId,
    agentId,
    resource,
    allowed,
    decision: allowed ? 'allow' : 'deny',
    code,
    reason,
  }
}

/**
 * Bind one agent to one tenant and return a new registry. Re-binding the same
 * pair is idempotent; binding an agent that already belongs to another tenant
 * is denied. An agent limit of 0 means unlimited.
 */
export function bindTenant(registryInput, input = {}) {
  const registry = normalizeRegistry(registryInput)
  const tenantId = String(input?.tenantId ?? '').trim()
  const agentId = String(input?.agentId ?? '').trim()
  if (!tenantId) {
    return {
      ok: false,
      code: 'invalid-tenant',
      reason: 'tenantId is required',
      registry,
      tenant: null,
      alreadyBound: false,
    }
  }
  if (!agentId) {
    return {
      ok: false,
      code: 'invalid-agent',
      reason: 'agentId is required',
      registry,
      tenant: null,
      alreadyBound: false,
    }
  }
  const tenant = registry.tenants[tenantId]
  if (!tenant) {
    return {
      ok: false,
      code: 'unknown-tenant',
      reason: `tenant not found: ${tenantId}`,
      registry,
      tenant: null,
      alreadyBound: false,
    }
  }
  const boundTo = findTenantForAgent(registry, agentId)
  if (boundTo.includes(tenantId)) {
    return {
      ok: true,
      code: 'already-bound',
      reason: `agent ${agentId} is already bound to tenant ${tenantId}`,
      registry,
      tenant,
      alreadyBound: true,
    }
  }
  if (boundTo.length > 0) {
    return {
      ok: false,
      code: 'agent-bound-elsewhere',
      reason: `agent ${agentId} is already bound to tenant ${boundTo[0]}`,
      registry,
      tenant,
      alreadyBound: false,
    }
  }
  if (tenant.limits.maxAgents > 0 && tenant.agents.length >= tenant.limits.maxAgents) {
    return {
      ok: false,
      code: 'agent-limit',
      reason: `tenant ${tenantId} reached maxAgents ${tenant.limits.maxAgents}`,
      registry,
      tenant,
      alreadyBound: false,
    }
  }

  const nextRegistry = normalizeRegistry(registry)
  const nextTenant = nextRegistry.tenants[tenantId]
  nextTenant.agents = [...nextTenant.agents, agentId].sort()
  return {
    ok: true,
    code: 'bound',
    reason: `agent ${agentId} bound to tenant ${tenantId}`,
    registry: nextRegistry,
    tenant: nextTenant,
    alreadyBound: false,
  }
}

/**
 * Decide whether an agent may use a resource under a tenant. Checks tenant
 * existence, agent binding, and workspace containment. A missing/unknown
 * tenant, unbound agent, cross-tenant agent, or escaping path is denied.
 */
export function checkTenant(registryInput, input = {}) {
  const registry = normalizeRegistry(registryInput)
  const tenantId = String(input?.tenantId ?? '').trim()
  const agentId = String(input?.agentId ?? '').trim()
  const resource = typeof input?.resource === 'string' ? input.resource.trim() : ''

  if (!tenantId) return decision(tenantId, agentId, resource, false, 'invalid-tenant', 'tenantId is required')
  const tenant = registry.tenants[tenantId]
  if (!tenant) return decision(tenantId, agentId, resource, false, 'unknown-tenant', `tenant not found: ${tenantId}`)

  if (agentId) {
    const boundTo = findTenantForAgent(registry, agentId)
    if (boundTo.length === 0) {
      return decision(tenantId, agentId, resource, false, 'agent-unbound', `agent ${agentId} is not bound to any tenant`)
    }
    if (!boundTo.includes(tenantId)) {
      return decision(tenantId, agentId, resource, false, 'cross-tenant', `agent ${agentId} belongs to tenant ${boundTo[0]}, not ${tenantId}`)
    }
  }

  if (resource) {
    if (!tenant.workspaceRoot) {
      return decision(tenantId, agentId, resource, false, 'missing-workspace', `tenant ${tenantId} has no workspaceRoot`)
    }
    const target = resolveResource(tenant.workspaceRoot, resource)
    if (!isWithinRoot(tenant.workspaceRoot, target)) {
      return decision(tenantId, agentId, resource, false, 'resource-outside-workspace', `resource escapes workspaceRoot ${tenant.workspaceRoot}`)
    }
  }

  return decision(
    tenantId,
    agentId,
    resource,
    true,
    'allow',
    agentId ? `agent ${agentId} is bound and allowed` : 'tenant exists and resource is inside workspaceRoot',
  )
}

export function listTenants(registryInput) {
  const registry = normalizeRegistry(registryInput)
  return Object.values(registry.tenants)
    .map((tenant) => ({
      id: tenant.id,
      name: tenant.name,
      plan: tenant.plan,
      workspaceRoot: tenant.workspaceRoot,
      maxAgents: tenant.limits.maxAgents,
      maxTokensPerDay: tenant.limits.maxTokensPerDay,
      agents: [...tenant.agents],
      agentCount: tenant.agents.length,
    }))
    .sort((a, b) => a.id.localeCompare(b.id))
}

function recordTenantId(record) {
  return String(record?.tenantId ?? record?.tenant ?? '').trim()
}

/**
 * Aggregate audit records per tenant. Only `action: "check"` records count as
 * checks; `action: "bind"` records count as binds. Tokens come from the
 * record's `tokens` field and are reported, not enforced.
 */
export function usageSummary(registryInput, recordsInput = [], options = {}) {
  const registry = normalizeRegistry(registryInput)
  const records = Array.isArray(recordsInput) ? recordsInput : []
  const filter = String(options?.tenantId ?? '').trim()
  const byTenant = new Map()

  for (const tenant of Object.values(registry.tenants)) {
    if (filter && tenant.id !== filter) continue
    byTenant.set(tenant.id, {
      tenantId: tenant.id,
      name: tenant.name,
      plan: tenant.plan,
      agents: tenant.agents.length,
      maxAgents: tenant.limits.maxAgents,
      binds: 0,
      checks: 0,
      allow: 0,
      deny: 0,
      tokens: 0,
      maxTokensPerDay: tenant.limits.maxTokensPerDay,
      tokensPercent: 0,
    })
  }

  let malformed = 0
  let unknown = 0
  for (const record of records) {
    if (!isPlainObject(record) || record.malformed === true) {
      malformed += 1
      continue
    }
    const tenantId = recordTenantId(record)
    const entry = byTenant.get(tenantId)
    if (!entry) {
      unknown += 1
      continue
    }
    if (record.action === 'bind') entry.binds += 1
    if (record.action === 'check') {
      entry.checks += 1
      if (record.allowed === true || record.decision === 'allow') entry.allow += 1
      else if (record.allowed === false || record.decision === 'deny') entry.deny += 1
      entry.tokens += nonNegativeInt(record.tokens, 0)
    }
  }

  const items = [...byTenant.values()]
    .map((entry) => ({
      ...entry,
      tokensPercent: entry.maxTokensPerDay > 0
        ? Math.round((entry.tokens / entry.maxTokensPerDay) * 1000) / 10
        : 0,
    }))
    .sort((a, b) => a.tenantId.localeCompare(b.tenantId))

  return {
    total: items.length,
    malformed,
    unknown,
    byTenant: items,
  }
}
