import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  DEFAULT_REGISTRY,
  bindTenant,
  checkTenant,
  listTenants,
  normalizeRegistry,
  usageSummary,
} from './lib/logic.js'
import { appendJsonl, readJson, readJsonl, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-tenant'
export const inject = ['tools']

const DEFAULT_REGISTRY_PATH = '.dsh-tenant/registry.json'
const DEFAULT_AUDIT_PATH = '.dsh-tenant/audit.jsonl'

function registryFile(args) {
  return resolveMaybe(process.cwd(), args?.registryPath ?? DEFAULT_REGISTRY_PATH)
}

function auditFile(args) {
  return resolveMaybe(process.cwd(), args?.auditPath ?? DEFAULT_AUDIT_PATH)
}

async function loadRegistry(args) {
  return normalizeRegistry(await readJson(registryFile(args), DEFAULT_REGISTRY))
}

function tokenCount(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.max(0, Math.floor(number))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'tenant_bind',
    description:
      'Bind one agent to a tenant from the tenant registry and persist the binding. Returns ok, the tenant agent count, and a reason; denied binds are audited but leave the registry unchanged.',
    parameters: {
      tenantId: { type: 'string', required: true, description: 'Tenant id in the registry.' },
      agentId: { type: 'string', required: true, description: 'Agent id to bind to the tenant.' },
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-tenant/registry.json.' },
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-tenant/audit.jsonl.' },
      dryRun: { type: 'boolean', description: 'When true, validate without writing the registry or an audit record.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          tenantId: { type: 'string', required: true },
          agentId: { type: 'string', required: true },
          agentCount: { type: 'integer', required: true },
          alreadyBound: { type: 'boolean', required: true },
          code: { type: 'string', required: true },
          reason: { type: 'string', required: true },
          audited: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `tenant bind ${value.ok ? 'OK' : 'DENIED'} ${value.agentId} -> ${value.tenantId}: ${value.reason}${value.audited ? ' — audited' : ''}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const result = bindTenant(await loadRegistry(args), args)
      const audited = args?.dryRun !== true
      if (audited) {
        await appendJsonl(auditFile(args), {
          ts: new Date().toISOString(),
          action: 'bind',
          tenantId: String(args?.tenantId ?? ''),
          agentId: String(args?.agentId ?? ''),
          decision: result.ok ? 'allow' : 'deny',
          allowed: result.ok,
          code: result.code,
          reason: result.reason,
          agentCount: result.tenant?.agents.length ?? 0,
        })
      }
      if (result.ok && args?.dryRun !== true) {
        await writeJson(registryFile(args), result.registry)
      }
      return {
        ok: result.ok,
        tenantId: String(args?.tenantId ?? ''),
        agentId: String(args?.agentId ?? ''),
        agentCount: result.tenant?.agents.length ?? 0,
        alreadyBound: result.alreadyBound,
        code: result.code,
        reason: result.reason,
        audited,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Bind tenant: ${args?.agentId ?? 'agent'} -> ${args?.tenantId ?? 'tenant'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'tenant_check',
    description:
      'Check whether an agent may use a resource under a tenant. Returns allow or deny with a machine-readable code and reason; the decision is appended to the audit log unless dryRun is true.',
    parameters: {
      tenantId: { type: 'string', required: true, description: 'Tenant id to check against.' },
      agentId: { type: 'string', description: 'Agent id; when set it must be bound to this tenant.' },
      resource: { type: 'string', description: 'Absolute or workspace-relative resource path to check.' },
      tokens: { type: 'integer', description: 'Tokens attributed to this check for usage reporting; defaults to 0.' },
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-tenant/registry.json.' },
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-tenant/audit.jsonl.' },
      dryRun: { type: 'boolean', description: 'When true, evaluate without writing an audit record.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          decision: { type: 'string', required: true, enum: ['allow', 'deny'] },
          allowed: { type: 'boolean', required: true },
          code: { type: 'string', required: true },
          reason: { type: 'string', required: true },
          tenantId: { type: 'string', required: true },
          agentId: { type: 'string', required: true },
          resource: { type: 'string', required: true },
          workspaceRoot: { type: 'string', required: true },
          audited: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `tenant check ${value.decision.toUpperCase()} ${value.tenantId}${value.agentId ? ` / ${value.agentId}` : ''}${value.resource ? `: ${value.resource}` : ''} — ${value.reason}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const registry = await loadRegistry(args)
      const result = checkTenant(registry, args)
      const tokens = tokenCount(args?.tokens)
      const audited = args?.dryRun !== true
      if (audited) {
        await appendJsonl(auditFile(args), {
          ts: new Date().toISOString(),
          action: 'check',
          tenantId: result.tenantId,
          agentId: result.agentId,
          resource: result.resource,
          decision: result.decision,
          allowed: result.allowed,
          code: result.code,
          reason: result.reason,
          tokens,
        })
      }
      return {
        decision: result.decision,
        allowed: result.allowed,
        code: result.code,
        reason: result.reason,
        tenantId: result.tenantId,
        agentId: result.agentId,
        resource: result.resource,
        workspaceRoot: registry.tenants[result.tenantId]?.workspaceRoot ?? '',
        audited,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Check tenant: ${args?.tenantId ?? 'tenant'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'tenant_list',
    description:
      'List tenants with their plan, workspace root, limits, and bound agent count, plus usage aggregated from the tenant audit log (checks, allow/deny, tokens, and daily-token percentage).',
    parameters: {
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-tenant/registry.json.' },
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-tenant/audit.jsonl.' },
      tenantId: { type: 'string', description: 'Optional tenant id to limit the usage summary to one tenant.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          tenants: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                plan: { type: 'string', required: true },
                workspaceRoot: { type: 'string', required: true },
                maxAgents: { type: 'integer', required: true },
                maxTokensPerDay: { type: 'integer', required: true },
                agentCount: { type: 'integer', required: true },
              },
            },
          },
          usage: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              total: { type: 'integer', required: true },
              malformed: { type: 'integer', required: true },
              unknown: { type: 'integer', required: true },
              byTenant: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    tenantId: { type: 'string', required: true },
                    name: { type: 'string', required: true },
                    plan: { type: 'string', required: true },
                    agents: { type: 'integer', required: true },
                    maxAgents: { type: 'integer', required: true },
                    binds: { type: 'integer', required: true },
                    checks: { type: 'integer', required: true },
                    allow: { type: 'integer', required: true },
                    deny: { type: 'integer', required: true },
                    tokens: { type: 'integer', required: true },
                    maxTokensPerDay: { type: 'integer', required: true },
                    tokensPercent: { type: 'number', required: true },
                  },
                },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `tenants: ${value.total} (${value.tenants.map((tenant) => `${tenant.id}:${tenant.agentCount} agents`).join(', ') || 'none'}); checks: ${value.usage.byTenant.reduce((sum, entry) => sum + entry.checks, 0)}, tokens: ${value.usage.byTenant.reduce((sum, entry) => sum + entry.tokens, 0)}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const registry = await loadRegistry(args)
      const tenants = listTenants(registry).map(({ agents, ...entry }) => entry)
      const usage = usageSummary(registry, await readJsonl(auditFile(args)), { tenantId: args?.tenantId })
      return { total: tenants.length, tenants, usage }
    },
    presentCall: () => ({ card: 'generic', title: 'List tenants', kind: 'other' }),
  }))
}
