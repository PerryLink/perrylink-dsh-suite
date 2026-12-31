import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { scanFraud, validateRules } from './lib/logic.js'

export const name = 'dsh-fraud'
export const inject = ['tools']

const DEFAULT_RULES_PATH = '.dsh-fraud/rules.json'

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error?.code === 'ENOENT') throw new Error(`file not found: ${file}`)
    if (error instanceof SyntaxError) throw new Error(`invalid JSON in ${file}: ${error.message}`)
    throw error
  }
}

async function readJsonOptional(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    if (error instanceof SyntaxError) throw new Error(`invalid JSON in ${file}: ${error.message}`)
    throw error
  }
}

async function loadTransactions(args) {
  if (Array.isArray(args?.txns)) return args.txns
  if (!args?.txnsPath) throw new Error('txns or txnsPath is required')
  const txns = await readJson(resolveMaybe(process.cwd(), args.txnsPath))
  if (!Array.isArray(txns)) throw new Error('transactions must be a JSON array')
  return txns
}

async function loadRules(args) {
  if (args?.rules && typeof args.rules === 'object' && !Array.isArray(args.rules)) {
    return { rules: args.rules, source: 'inline', path: '' }
  }
  if (args?.rulesPath) {
    const file = resolveMaybe(process.cwd(), args.rulesPath)
    return { rules: await readJson(file), source: 'file', path: file }
  }
  const file = resolveMaybe(process.cwd(), DEFAULT_RULES_PATH)
  const rules = await readJsonOptional(file)
  if (rules !== null) return { rules, source: 'file', path: file }
  return { rules: null, source: 'defaults', path: DEFAULT_RULES_PATH }
}

const RULES_SCHEMA = {
  type: 'object',
  required: true,
  additionalProperties: true,
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'fraud_scan',
    description:
      'Scan transactions for duplicate invoices, rounded amounts, weekend/holiday dates, split payments, vendor-employee name matches and over-threshold amounts. Returns findings, a 0-100 risk score…',
    parameters: {
      txns: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline transaction array.',
      },
      txnsPath: { type: 'string', description: 'Path to a transactions JSON array; used when txns is absent.' },
      rules: { type: 'object', additionalProperties: true, description: 'Inline rules object.' },
      rulesPath: { type: 'string', description: 'Path to a rules JSON file; defaults to .dsh-fraud/rules.json when present.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                ruleId: { type: 'string', required: true },
                code: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                txnIds: { type: 'array', required: true, items: { type: 'string' } },
                invoiceId: { oneOf: [{ type: 'string' }, { type: 'null' }] },
                vendor: { oneOf: [{ type: 'string' }, { type: 'null' }] },
                employee: { oneOf: [{ type: 'string' }, { type: 'null' }] },
                amount: { type: 'number' },
                total: { type: 'number' },
                threshold: { type: 'number' },
                windowDays: { type: 'integer' },
                date: { oneOf: [{ type: 'string' }, { type: 'null' }] },
                message: { type: 'string', required: true },
              },
            },
          },
          score: { type: 'integer', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              total: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
              scanned: { type: 'integer', required: true },
              skipped: { type: 'integer', required: true },
              flaggedTransactions: { type: 'integer', required: true },
              byCode: { type: 'object', required: true, additionalProperties: true },
            },
          },
          rulesSource: { type: 'string', required: true },
          rulesPath: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `fraud scan: score ${value.score}/100 — ${value.summary.total} findings on ${value.summary.flaggedTransactions}/${value.summary.scanned} transactions`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const txns = await loadTransactions(args)
      const loaded = await loadRules(args)
      const result = scanFraud(txns, loaded.rules)
      return {
        findings: result.findings,
        score: result.score,
        summary: result.summary,
        rulesSource: loaded.source,
        rulesPath: loaded.path,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: 'Scan transactions for fraud', kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'fraud_rules',
    description:
      'List the effective fraud rules (inline, file, or the default .dsh-fraud/rules.json) or validate a rules object and return errors and warnings.',
    parameters: {
      action: {
        type: 'string',
        enum: ['list', 'validate'],
        description: 'list (default) shows effective rules; validate checks a rules object.',
      },
      rules: { type: 'object', additionalProperties: true, description: 'Inline rules object.' },
      rulesPath: { type: 'string', description: 'Path to a rules JSON file; defaults to .dsh-fraud/rules.json when present.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true },
          source: { type: 'string', required: true },
          path: { type: 'string', required: true },
          valid: { type: 'boolean', required: true },
          errors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                field: { type: 'string', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
          warnings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                field: { type: 'string', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
          rules: RULES_SCHEMA,
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `fraud rules (${value.source}): ${value.valid ? 'valid' : `${value.errors.length} errors`} — ${value.warnings.length} warnings`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const action = args?.action === 'validate' ? 'validate' : 'list'
      const loaded = await loadRules(args)
      const result = validateRules(loaded.rules)
      return {
        action,
        source: loaded.source,
        path: loaded.path,
        valid: result.valid,
        errors: result.errors,
        warnings: result.warnings,
        rules: result.rules,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Fraud rules (${args.action ?? 'list'})`, kind: 'other', rawInput: args }),
  }))
}
