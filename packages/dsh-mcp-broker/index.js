import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  issueLease,
  listLeases,
  revokeLease,
} from './lib/logic.js'

export const name = 'dsh-mcp-broker'
export const inject = ['tools']

const DEFAULT_LEASES_PATH = '.dsh-mcp/leases.json'

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJson(file, fallback) {
  try {
    const text = await fs.readFile(file, 'utf8')
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`${file} is not valid JSON`)
    }
  } catch (error) {
    if (error && error.code === 'ENOENT') return fallback
    throw error
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmp, file)
}

const LEASE_SCHEMA = {
  type: 'object',
  required: true,
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    server: { type: 'string', required: true },
    scopes: { type: 'array', required: true, items: { type: 'string' } },
    issuedAt: { type: 'string', required: true },
    expiresAt: { type: 'string', required: true },
    status: { type: 'string', required: true, enum: ['active', 'revoked', 'expired'] },
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'mcp_broker_issue',
    description:
      'Record a short-lived MCP credential lease in the local lease ledger. Returns the lease and ledger total. This is bookkeeping only; no secret manager is contacted and no credential is created.',
    parameters: {
      server: { type: 'string', required: true, description: 'MCP server name the lease is for.' },
      scopes: {
        type: 'array',
        required: true,
        items: { type: 'string' },
        description: 'Scopes granted by the lease; at least one is required.',
      },
      ttlSeconds: { type: 'integer', description: 'Lease lifetime in seconds; defaults to 900, max 86400.' },
      id: { type: 'string', description: 'Optional lease id; generated when omitted.' },
      path: { type: 'string', description: 'Lease ledger path; defaults to .dsh-mcp/leases.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          issued: { type: 'boolean', required: true },
          lease: LEASE_SCHEMA,
          total: { type: 'integer', required: true },
          path: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `mcp lease issued: ${value.lease.id} for ${value.lease.server} (${value.lease.scopes.join(', ')}), expires ${value.lease.expiresAt}; ${value.total} lease(s) in ${value.path}`,
      }],
    },
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_LEASES_PATH)
      const broker = await readJson(file, { leases: [] })
      const result = issueLease(broker, {
        server: args.server,
        scopes: args.scopes,
        ttlSeconds: args.ttlSeconds,
        id: args.id,
      }, new Date().toISOString())
      if (!result.ok) throw new Error(result.error)
      await writeJson(file, result.broker)
      return {
        issued: true,
        lease: result.lease,
        total: result.broker.leases.length,
        path: file,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Issue MCP lease: ${args.server}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'mcp_broker_revoke',
    description:
      'Revoke one lease in the local MCP lease ledger. Revoking an already revoked lease is reported as unchanged.',
    parameters: {
      id: { type: 'string', required: true, description: 'Lease id to revoke.' },
      path: { type: 'string', description: 'Lease ledger path; defaults to .dsh-mcp/leases.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          revoked: { type: 'boolean', required: true },
          changed: { type: 'boolean', required: true },
          lease: LEASE_SCHEMA,
          total: { type: 'integer', required: true },
          path: { type: 'string', required: true },
          note: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.changed
          ? `mcp lease revoked: ${value.lease.id} (${value.lease.server}); ${value.total} lease(s) in ${value.path}`
          : `mcp lease ${value.lease.id} was already revoked; ${value.total} lease(s) in ${value.path}`,
      }],
    },
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_LEASES_PATH)
      const broker = await readJson(file, { leases: [] })
      const result = revokeLease(broker, { id: args.id })
      if (!result.ok) throw new Error(result.error)
      await writeJson(file, result.broker)
      return {
        revoked: true,
        changed: result.changed,
        lease: result.lease,
        total: result.broker.leases.length,
        path: file,
        note: result.note,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Revoke MCP lease: ${args.id}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'mcp_broker_list',
    description:
      'List MCP leases from the local ledger with effective status (active, revoked, or expired), optional server/status filters, and counts.',
    parameters: {
      server: { type: 'string', description: 'Filter by exact server name (case-insensitive).' },
      status: {
        type: 'string',
        enum: ['active', 'revoked', 'expired'],
        description: 'Filter by effective status.',
      },
      includeExpired: { type: 'boolean', description: 'Include expired leases; defaults to true.' },
      path: { type: 'string', description: 'Lease ledger path; defaults to .dsh-mcp/leases.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          all: { type: 'integer', required: true },
          active: { type: 'integer', required: true },
          revoked: { type: 'integer', required: true },
          expired: { type: 'integer', required: true },
          leases: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                server: { type: 'string', required: true },
                scopes: { type: 'array', required: true, items: { type: 'string' } },
                issuedAt: { type: 'string', required: true },
                expiresAt: { type: 'string', required: true },
                status: { type: 'string', required: true, enum: ['active', 'revoked', 'expired'] },
                expired: { type: 'boolean', required: true },
              },
            },
          },
          path: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `mcp leases: ${value.total} shown (${value.all} total; ${value.active} active, ${value.revoked} revoked, ${value.expired} expired) from ${value.path}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_LEASES_PATH)
      const broker = await readJson(file, { leases: [] })
      const result = listLeases(broker, {
        server: args?.server,
        status: args?.status,
        includeExpired: args?.includeExpired,
      }, new Date().toISOString())
      return { ...result, path: file }
    },
    presentCall: () => ({
      card: 'generic',
      title: 'List MCP leases',
      kind: 'other',
    }),
  }))
}
