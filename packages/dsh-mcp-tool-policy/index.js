import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  checkMcpTool,
  normalizePolicy,
  validateRules,
} from './lib/logic.js'

export const name = 'dsh-mcp-tool-policy'
export const inject = ['tools']

const DEFAULT_POLICY_PATH = '.dsh-mcp/policy.json'

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function loadPolicy(file) {
  try {
    const text = await fs.readFile(file, 'utf8')
    try {
      return { policy: JSON.parse(text), source: file }
    } catch {
      throw new Error(`${file} is not valid JSON`)
    }
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return { policy: { rules: [], default: 'ask' }, source: 'default' }
    }
    throw error
  }
}

const ISSUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    field: { type: 'string', required: true },
    message: { type: 'string', required: true },
  },
}

const RULE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    server: { type: 'string', required: true },
    tool: { type: 'string', required: true },
    action: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
    reason: { type: 'string', required: true },
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'mcp_policy_check',
    description:
      'Evaluate one MCP server/tool pair against the local policy. Returns allow, ask, or deny with all matching rules and the winning reason; unmatched calls use the policy default (ask unless…',
    parameters: {
      server: { type: 'string', required: true, description: 'MCP server name.' },
      tool: { type: 'string', required: true, description: 'MCP tool name.' },
      path: { type: 'string', description: 'Policy path; defaults to .dsh-mcp/policy.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
          server: { type: 'string', required: true },
          tool: { type: 'string', required: true },
          matched: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                action: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
                reason: { type: 'string', required: true },
              },
            },
          },
          matchedIds: { type: 'array', required: true, items: { type: 'string' } },
          reason: { type: 'string', required: true },
          defaultAction: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
          defaultUsed: { type: 'boolean', required: true },
          source: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `mcp policy ${value.action.toUpperCase()} ${value.server}/${value.tool}${value.matchedIds.length ? ` (rules: ${value.matchedIds.join(', ')})` : ` (default: ${value.defaultAction})`} — ${value.reason}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_POLICY_PATH)
      const { policy, source } = await loadPolicy(file)
      const result = checkMcpTool(policy, { server: args.server, tool: args.tool })
      return { ...result, source }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Check MCP policy: ${args.server}/${args.tool}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'mcp_policy_rules',
    description:
      'List the rules in the local MCP tool policy with counts, or validate the policy file for bad actions, missing servers, duplicate ids, and invalid defaults.',
    parameters: {
      mode: {
        type: 'string',
        enum: ['list', 'validate'],
        description: 'list (default) returns normalized rules and counts; validate returns errors and warnings.',
      },
      path: { type: 'string', description: 'Policy path; defaults to .dsh-mcp/policy.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          mode: { type: 'string', required: true, enum: ['list', 'validate'] },
          source: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          defaultAction: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
          valid: { type: 'boolean', required: true },
          errors: { type: 'array', required: true, items: ISSUE_SCHEMA },
          warnings: { type: 'array', required: true, items: ISSUE_SCHEMA },
          byAction: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              allow: { type: 'integer', required: true },
              ask: { type: 'integer', required: true },
              deny: { type: 'integer', required: true },
            },
          },
          rules: { type: 'array', required: true, items: RULE_SCHEMA },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.mode === 'validate'
          ? `mcp policy validate: ${value.total} rule(s), ${value.valid ? 'valid' : `${value.errors.length} error(s)`}, ${value.warnings.length} warning(s)`
          : `mcp policy: ${value.total} rule(s) — ${value.byAction.allow} allow, ${value.byAction.ask} ask, ${value.byAction.deny} deny; default ${value.defaultAction}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_POLICY_PATH)
      const { policy, source } = await loadPolicy(file)
      const mode = args?.mode === 'validate' ? 'validate' : 'list'
      const normalized = normalizePolicy(policy)
      const validation = validateRules(policy)
      const byAction = { allow: 0, ask: 0, deny: 0 }
      for (const rule of normalized.rules) byAction[rule.action] += 1

      return {
        mode,
        source,
        total: normalized.rules.length,
        defaultAction: normalized.default,
        valid: validation.valid,
        errors: validation.errors,
        warnings: validation.warnings,
        byAction,
        rules: normalized.rules,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.mode === 'validate' ? 'Validate MCP policy' : 'List MCP policy rules',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
