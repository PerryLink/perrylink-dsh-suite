import { defineTool } from '@deepseek-ai/dsh-tools'
import { auditRecord, bind, check, listIdentities } from './lib/logic.js'
import { appendJsonl, readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-agent-passport'
export const legacyAliases = []
export const inject = ['tools']

const DEFAULT_REGISTRY_PATH = '.dsh-identity/registry.json'
const DEFAULT_AUDIT_PATH = '.dsh-identity/audit.jsonl'

function registryFile(args) {
  return resolveMaybe(process.cwd(), args?.registryPath ?? DEFAULT_REGISTRY_PATH)
}

function auditFile(args) {
  return resolveMaybe(process.cwd(), args?.auditPath ?? DEFAULT_AUDIT_PATH)
}

function displayIdentity(identity) {
  if (typeof identity === 'string') return identity
  try {
    return JSON.stringify(identity)
  } catch {
    return ''
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'identity_bind',
    description:
      'Bind or update one agent identity with scopes, allowed tools, and an optional expiry. Returns the stored identity and total agent count.',
    parameters: {
      agentId: { type: 'string', required: true, description: 'Stable agent id, for example reviewer.' },
      identity: { type: 'string', description: 'Human-readable identity or owner, for example alice@example.com.' },
      scopes: { type: 'array', items: { type: 'string' }, description: 'Allowed scopes; supports exact values and * wildcards.' },
      tools: { type: 'array', items: { type: 'string' }, description: 'Allowed tools; supports exact values, * and patterns such as db_*.' },
      expiresAt: { type: 'string', description: 'ISO 8601 expiry; omit for no expiry.' },
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-identity/registry.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          agentId: { type: 'string', required: true },
          identity: { type: 'string', required: true },
          scopes: { type: 'array', required: true, items: { type: 'string' } },
          tools: { type: 'array', required: true, items: { type: 'string' } },
          expiresAt: { type: 'string', required: true },
          total: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `bound agent ${value.agentId} (${value.scopes.length} scopes, ${value.tools.length} tools${value.expiresAt ? `, expires ${value.expiresAt}` : ', no expiry'}); ${value.total} agents registered`,
      }],
    },
    async execute(args) {
      const registry = await readJson(registryFile(args), { agents: {} })
      const next = bind(registry, args)
      await writeJson(registryFile(args), next)
      const agent = next.agents[String(args.agentId).trim()]
      return {
        agentId: String(args.agentId).trim(),
        identity: displayIdentity(agent.identity),
        scopes: agent.scopes,
        tools: agent.tools,
        expiresAt: agent.expiresAt ?? '',
        total: Object.keys(next.agents).length,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Bind agent identity: ${args.agentId}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'identity_check',
    description:
      'Check whether an agent may use a tool or scope now. Returns allow, deny, or expired with a reason, and appends the decision to the JSONL audit log.',
    parameters: {
      agentId: { type: 'string', required: true, description: 'Agent id to check.' },
      tool: { type: 'string', description: 'Tool name to authorize; omit to check only identity and expiry.' },
      scope: { type: 'string', description: 'Scope to authorize; omit to skip the scope check.' },
      now: { type: 'string', description: 'ISO 8601 time override for checks; defaults to the current time.' },
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-identity/registry.json.' },
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-identity/audit.jsonl.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          decision: { type: 'string', required: true, enum: ['allow', 'deny', 'expired'] },
          allowed: { type: 'boolean', required: true },
          reason: { type: 'string', required: true },
          agentId: { type: 'string', required: true },
          tool: { type: 'string', required: true },
          scope: { type: 'string', required: true },
          expiresAt: { type: 'string', required: true },
          audited: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `identity ${value.agentId}: ${value.decision.toUpperCase()}${value.tool ? ` tool=${value.tool}` : ''}${value.scope ? ` scope=${value.scope}` : ''} (${value.reason})${value.audited ? ' — audited' : ''}`,
      }],
    },
    async execute(args) {
      const registry = await readJson(registryFile(args), { agents: {} })
      const result = check(registry, args)
      await appendJsonl(auditFile(args), auditRecord(result))
      return {
        decision: result.decision,
        allowed: result.allowed,
        reason: result.reason,
        agentId: result.agentId,
        tool: result.tool,
        scope: result.scope,
        expiresAt: result.expiresAt ?? '',
        audited: true,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Check identity: ${args.agentId}${args.tool ? ` → ${args.tool}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'identity_list',
    description: 'List registered agent identities with their scopes, tools, expiry, and expired flag.',
    parameters: {
      registryPath: { type: 'string', description: 'Registry JSON path; defaults to .dsh-identity/registry.json.' },
      now: { type: 'string', description: 'ISO 8601 time override for the expired flag; defaults to the current time.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          agents: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                agentId: { type: 'string', required: true },
                identity: { type: 'json', required: true },
                scopes: { type: 'array', required: true, items: { type: 'string' } },
                tools: { type: 'array', required: true, items: { type: 'string' } },
                expiresAt: { type: 'json', required: true },
                expired: { type: 'boolean', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.total === 0
          ? 'identity registry: no agents'
          : `identity registry: ${value.total} agents — ${value.agents.map((agent) => `${agent.agentId}${agent.expired ? ' (expired)' : ''}`).join(', ')}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const registry = await readJson(registryFile(args), { agents: {} })
      const agents = listIdentities(registry, args?.now)
      return { total: agents.length, agents }
    },
    presentCall: () => ({ card: 'generic', title: 'List agent identities', kind: 'other' }),
  }))
}
