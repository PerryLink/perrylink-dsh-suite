import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  addServer,
  auditRecord,
  checkTool,
  normalizeRegistry,
} from './lib/logic.js'
import { appendJsonl, readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-mcp-gateway'
export const inject = ['tools']

const DEFAULT_REGISTRY_PATH = '.dsh-mcp/registry.json'
const DEFAULT_AUDIT_PATH = '.dsh-mcp/audit.jsonl'

function registryFile(args) {
  return resolveMaybe(process.cwd(), args?.registryPath ?? DEFAULT_REGISTRY_PATH)
}

function auditFile(args) {
  return resolveMaybe(process.cwd(), args?.auditPath ?? DEFAULT_AUDIT_PATH)
}

function serverFromArgs(args) {
  if (args?.server && typeof args.server === 'object') return args.server
  if (!args?.name) return undefined
  return {
    name: args.name,
    transport: args.transport,
    command: args.command,
    url: args.url,
    tools: args.tools,
    allow: args.allow,
    deny: args.deny,
    risk: args.risk,
  }
}

function summarize(registry) {
  return registry.servers.map((server) => ({
    name: server.name,
    transport: server.transport,
    risk: server.risk,
    tools: server.tools,
    allow: server.allow,
    deny: server.deny,
    command: server.command,
    url: server.url,
  }))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'mcp_registry',
    description:
      'List or update the local MCP server registry. Servers carry a name, transport, connection details, declared tools, allow/deny patterns, and a risk level.',
    parameters: {
      action: {
        type: 'string',
        required: true,
        enum: ['list', 'add'],
        description: 'list reads the registry; add inserts or replaces one server.',
      },
      registryPath: {
        type: 'string',
        description: 'Registry JSON path; defaults to .dsh-mcp/registry.json.',
      },
      server: {
        type: 'object',
        additionalProperties: true,
        description: 'Server object for add: { name, transport, command?, url?, tools, allow, deny, risk }.',
      },
      name: { type: 'string', description: 'Flat alternative to server.name.' },
      transport: { type: 'string', enum: ['stdio', 'http'], description: 'Flat alternative to server.transport.' },
      command: { type: 'string', description: 'Flat alternative to server.command for stdio transport.' },
      url: { type: 'string', description: 'Flat alternative to server.url for http transport.' },
      tools: {
        type: 'array',
        items: { type: 'string' },
        description: 'Flat alternative to server.tools; glob patterns are accepted.',
      },
      allow: {
        type: 'array',
        items: { type: 'string' },
        description: 'Flat alternative to server.allow; glob patterns are accepted.',
      },
      deny: {
        type: 'array',
        items: { type: 'string' },
        description: 'Flat alternative to server.deny; glob patterns are accepted.',
      },
      risk: {
        type: 'string',
        enum: ['low', 'medium', 'high', 'critical'],
        description: 'Flat alternative to server.risk; defaults to medium.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['list', 'add'] },
          registryPath: { type: 'string', required: true },
          count: { type: 'integer', required: true },
          servers: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                transport: { type: 'string', required: true },
                risk: { type: 'string', required: true },
                tools: { type: 'array', required: true, items: { type: 'string' } },
                allow: { type: 'array', required: true, items: { type: 'string' } },
                deny: { type: 'array', required: true, items: { type: 'string' } },
                command: { type: 'string', required: true },
                url: { type: 'string', required: true },
              },
            },
          },
          added: { type: 'boolean', required: true },
          updated: { type: 'boolean', required: true },
          error: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `mcp registry: ${value.count} server(s)${value.added ? ', added' : ''}${value.updated ? ', updated' : ''}${value.error ? ` — ${value.error}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => args?.action !== 'add',
    async execute(args) {
      const file = registryFile(args)
      const registry = normalizeRegistry(await readJson(file, { servers: [] }))
      const action = args?.action === 'add' ? 'add' : 'list'
      if (action === 'list') {
        return {
          action,
          registryPath: file,
          count: registry.servers.length,
          servers: summarize(registry),
          added: false,
          updated: false,
        }
      }

      const result = addServer(registry, serverFromArgs(args))
      if (result.error) {
        return {
          action,
          registryPath: file,
          count: result.registry.servers.length,
          servers: summarize(result.registry),
          added: false,
          updated: false,
          error: result.error,
        }
      }
      await writeJson(file, result.registry)
      return {
        action,
        registryPath: file,
        count: result.registry.servers.length,
        servers: summarize(result.registry),
        added: result.added,
        updated: result.updated,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `MCP registry: ${args?.action ?? 'list'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'mcp_check',
    description:
      'Check whether one MCP tool call is allowed, denied, or needs confirmation according to the registry, then append the decision to the JSONL audit log.',
    parameters: {
      server: { type: 'string', required: true, description: 'Registered MCP server name.' },
      tool: { type: 'string', required: true, description: 'Tool name the agent intends to call.' },
      registryPath: {
        type: 'string',
        description: 'Registry JSON path; defaults to .dsh-mcp/registry.json.',
      },
      auditPath: {
        type: 'string',
        description: 'Audit JSONL path; defaults to .dsh-mcp/audit.jsonl.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['allow', 'deny', 'ask'] },
          server: { type: 'string', required: true },
          tool: { type: 'string', required: true },
          risk: { type: 'string', required: true },
          matched: { type: 'string', required: true },
          reason: { type: 'string', required: true },
          audited: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `mcp ${value.action.toUpperCase()} ${value.server}/${value.tool} (${value.matched}) — ${value.reason}`,
      }],
    },
    async execute(args) {
      const registry = normalizeRegistry(await readJson(registryFile(args), { servers: [] }))
      const result = checkTool(registry, { server: args?.server, tool: args?.tool })
      await appendJsonl(auditFile(args), auditRecord(result, { source: 'mcp_check' }))
      return { ...result, audited: true }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Check MCP tool: ${args?.server ?? ''}/${args?.tool ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
