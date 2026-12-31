import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  exportRules,
  migrateSettings,
  validateRules,
} from './lib/logic.js'

export const name = 'dsh-permission-migrate'
export const inject = ['tools']

const RULE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    action: { type: 'string', required: true, enum: ['allow', 'deny', 'ask'] },
    tool: { type: 'string', required: true },
    pattern: { type: 'string', required: true },
    raw: { type: 'string', required: true },
  },
}

const ISSUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    severity: { type: 'string', required: true, enum: ['error', 'warning'] },
    code: { type: 'string', required: true },
    message: { type: 'string', required: true },
    index: { type: 'integer', required: true },
  },
}

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJsonOrNull(file) {
  let text
  try {
    text = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw new Error(`cannot read ${file}: ${error?.message ?? error}`)
  }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`invalid JSON in ${file}: ${error?.message ?? error}`)
  }
}

async function loadSettings(args) {
  if (args?.settings && typeof args.settings === 'object' && !Array.isArray(args.settings)) {
    return args.settings
  }
  if (args?.settingsPath) {
    const file = resolveMaybe(process.cwd(), args.settingsPath)
    const data = await readJsonOrNull(file)
    if (data === null) throw new Error(`settings file not found: ${file}`)
    return data
  }
  throw new Error('permission_migrate requires settings or settingsPath')
}

async function loadRules(args) {
  if (Array.isArray(args?.rules)) return args.rules
  if (args?.rulesPath) {
    const file = resolveMaybe(process.cwd(), args.rulesPath)
    const data = await readJsonOrNull(file)
    if (data === null) throw new Error(`rules file not found: ${file}`)
    const list = Array.isArray(data) ? data : data?.rules
    if (!Array.isArray(list)) throw new Error(`rules file must be an array or { rules: [] }: ${file}`)
    return list
  }
  if (args?.settings && typeof args.settings === 'object' && !Array.isArray(args.settings)) {
    return migrateSettings(args.settings).rules
  }
  if (args?.settingsPath) {
    const file = resolveMaybe(process.cwd(), args.settingsPath)
    const data = await readJsonOrNull(file)
    if (data === null) throw new Error(`settings file not found: ${file}`)
    return migrateSettings(data).rules
  }
  throw new Error('permission_validate requires rules, rulesPath, settings, or settingsPath')
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'permission_migrate',
    description:
      'Convert a Claude Code settings permissions block (allow, deny, ask) into DSH-style rules {action, tool, pattern, raw}. Returns the rules, per-action counts, migration warnings, and a JSON or…',
    parameters: {
      settingsPath: {
        type: 'string',
        description: 'Path to a Claude Code settings JSON file.',
      },
      settings: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline settings object; takes precedence over settingsPath.',
      },
      format: {
        type: 'string',
        enum: ['json', 'yaml'],
        description: 'Rendering format for content; defaults to json.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          format: { type: 'string', required: true, enum: ['json', 'yaml'] },
          total: { type: 'integer', required: true },
          rules: { type: 'array', required: true, items: RULE_SCHEMA },
          byAction: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              allow: { type: 'integer', required: true },
              deny: { type: 'integer', required: true },
              ask: { type: 'integer', required: true },
            },
          },
          warnings: { type: 'array', required: true, items: { type: 'string' } },
          content: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `permission migrate: ${value.total} rules (${value.byAction.allow} allow, ${value.byAction.deny} deny, ${value.byAction.ask} ask), ${value.warnings.length} warning(s), format ${value.format}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const settings = await loadSettings(args)
      const migrated = migrateSettings(settings)
      const format = args?.format === 'yaml' ? 'yaml' : 'json'
      return {
        format,
        total: migrated.rules.length,
        rules: migrated.rules,
        byAction: migrated.byAction,
        warnings: migrated.warnings,
        content: exportRules(migrated.rules, format),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Migrate permissions${args?.settingsPath ? `: ${args.settingsPath}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'permission_validate',
    description:
      'Validate DSH-style permission rules for empty fields and conflicting or duplicate tool/pattern entries. Returns a validity flag and indexed error and warning issues.',
    parameters: {
      rules: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline rules to validate; highest precedence.',
      },
      rulesPath: {
        type: 'string',
        description: 'JSON file containing an array of rules or { rules: [] }.',
      },
      settingsPath: {
        type: 'string',
        description: 'Claude Code settings JSON to migrate first, then validate.',
      },
      settings: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline Claude Code settings to migrate first, then validate.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          valid: { type: 'boolean', required: true },
          errors: { type: 'integer', required: true },
          warnings: { type: 'integer', required: true },
          issues: { type: 'array', required: true, items: ISSUE_SCHEMA },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `permission validate: ${value.valid ? 'valid' : 'invalid'} — ${value.errors} error(s), ${value.warnings} warning(s) across ${value.total} rules`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const rules = await loadRules(args)
      return validateRules(rules)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Validate permissions${args?.rulesPath ? `: ${args.rulesPath}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
