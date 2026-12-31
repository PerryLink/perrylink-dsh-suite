import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  DEFAULT_RULES,
  normalizeRules,
  redactText,
  scanText,
  summarize,
} from './lib/logic.js'

export const name = 'dsh-data-guard'
export const inject = ['tools']

const DEFAULT_RULES_PATH = '.dsh-dataguard/rules.json'

const SEVERITY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    critical: { type: 'integer', required: true },
    high: { type: 'integer', required: true },
    medium: { type: 'integer', required: true },
    low: { type: 'integer', required: true },
    unknown: { type: 'integer', required: true },
  },
}

const TYPE_COUNT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    type: { type: 'string', required: true },
    count: { type: 'integer', required: true },
  },
}

const FINDING_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    type: { type: 'string', required: true },
    severity: { type: 'string', required: true },
    start: { type: 'integer', required: true },
    end: { type: 'integer', required: true },
    match: { type: 'string', required: true },
  },
}

const SUMMARY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    total: { type: 'integer', required: true },
    byType: { type: 'array', required: true, items: TYPE_COUNT_SCHEMA },
    bySeverity: { ...SEVERITY_SCHEMA, required: true },
    highest: { type: 'string', required: true },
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

async function loadRules(args) {
  if (args?.rulesPath) {
    const file = resolveMaybe(process.cwd(), args.rulesPath)
    const data = await readJsonOrNull(file)
    if (data === null) throw new Error(`rules file not found: ${file}`)
    const list = Array.isArray(data) ? data : data?.rules
    if (!Array.isArray(list)) throw new Error(`rules file must be an array or { rules: [] }: ${file}`)
    return normalizeRules(list)
  }

  const file = resolveMaybe(process.cwd(), DEFAULT_RULES_PATH)
  const data = await readJsonOrNull(file)
  if (data === null) return normalizeRules(DEFAULT_RULES)
  const list = Array.isArray(data) ? data : data?.rules
  if (!Array.isArray(list)) throw new Error(`default rules file must be an array or { rules: [] }: ${file}`)
  return normalizeRules(list)
}

async function inputText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) {
    const file = resolveMaybe(process.cwd(), args.textPath)
    try {
      return await fs.readFile(file, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') throw new Error(`text file not found: ${file}`)
      throw new Error(`cannot read ${file}: ${error?.message ?? error}`)
    }
  }
  return ''
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'data_scan',
    description:
      'Scan text for phone numbers, emails, ID cards, bank cards, and API keys using a local regex rule set. Returns typed findings with character offsets, severity counts, and the highest severity.',
    parameters: {
      text: { type: 'string', description: 'Inline text to scan.' },
      textPath: { type: 'string', description: 'UTF-8 file to scan; ignored when text is set.' },
      rulesPath: {
        type: 'string',
        description: 'Rule JSON path; defaults to .dsh-dataguard/rules.json, falling back to the built-in pack.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          characters: { type: 'integer', required: true },
          rules: { type: 'integer', required: true },
          total: { type: 'integer', required: true },
          findings: { type: 'array', required: true, items: FINDING_SCHEMA },
          summary: { ...SUMMARY_SCHEMA, required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.total === 0
          ? `data guard: no sensitive data matched in ${value.characters} characters`
          : `data guard: ${value.total} finding(s) in ${value.characters} characters (highest: ${value.summary.highest}; types: ${value.summary.byType.map((item) => item.type).join(', ')})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const rules = await loadRules(args)
      const text = await inputText(args)
      const findings = scanText(text, rules)
      return {
        characters: text.length,
        rules: rules.length,
        total: findings.length,
        findings,
        summary: summarize(findings),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Scan data${args?.textPath ? `: ${args.textPath}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'data_redact',
    description:
      'Redact phone numbers, emails, ID cards, bank cards, and API keys from text, replacing each match with [REDACTED:TYPE]. Returns the redacted text, replacement count, and severity summary.',
    parameters: {
      text: { type: 'string', description: 'Inline text to redact.' },
      textPath: { type: 'string', description: 'UTF-8 file to redact; ignored when text is set.' },
      rulesPath: {
        type: 'string',
        description: 'Rule JSON path; defaults to .dsh-dataguard/rules.json, falling back to the built-in pack.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          characters: { type: 'integer', required: true },
          rules: { type: 'integer', required: true },
          replacements: { type: 'integer', required: true },
          text: { type: 'string', required: true },
          summary: { ...SUMMARY_SCHEMA, required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.replacements === 0
          ? `data guard: no sensitive data matched; ${value.characters} characters unchanged`
          : `data guard: redacted ${value.replacements} item(s) (${value.summary.byType.map((item) => `${item.type}×${item.count}`).join(', ')})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const rules = await loadRules(args)
      const text = await inputText(args)
      const findings = scanText(text, rules)
      return {
        characters: text.length,
        rules: rules.length,
        replacements: findings.length,
        text: redactText(text, rules),
        summary: summarize(findings),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Redact data${args?.textPath ? `: ${args.textPath}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
