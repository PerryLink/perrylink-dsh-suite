import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { anomalies, checkStatement, ratios } from './lib/logic.js'

export const name = 'dsh-fin-statement'
export const inject = ['tools']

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

async function loadStatement(args) {
  if (args?.statement && typeof args.statement === 'object' && !Array.isArray(args.statement)) {
    return args.statement
  }
  if (!args?.statementPath) throw new Error('statement or statementPath is required')
  return readJson(resolveMaybe(process.cwd(), args.statementPath))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'statement_check',
    description:
      'Check financial-statement articulation: assets = liabilities + equity and netIncome = revenue - expenses, with a tolerance. Returns findings, totals, per-check details and anomalies.',
    parameters: {
      statement: { type: 'object', additionalProperties: true, description: 'Inline statement object.' },
      statementPath: { type: 'string', description: 'Path to a statement JSON file; used when statement is absent.' },
      tolerance: { type: 'number', description: 'Absolute tolerance for both identities; defaults to 0.01.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                message: { type: 'string', required: true },
                field: { type: 'string' },
                assets: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                liabilities: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                equity: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                liabilitiesAndEquity: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                reported: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                computed: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                difference: { oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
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
            },
          },
          totals: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              assets: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              liabilities: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              equity: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              revenue: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              expenses: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              netIncome: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
            },
          },
          checks: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              balance: {
                type: 'object',
                required: true,
                additionalProperties: false,
                properties: {
                  checked: { type: 'boolean', required: true },
                  ok: { type: 'boolean', required: true },
                  assets: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  liabilities: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  equity: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  liabilitiesAndEquity: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  difference: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                },
              },
              netIncome: {
                type: 'object',
                required: true,
                additionalProperties: false,
                properties: {
                  checked: { type: 'boolean', required: true },
                  ok: { type: 'boolean', required: true },
                  reported: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  computed: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                  difference: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                },
              },
            },
          },
          tolerance: { type: 'number', required: true },
          anomalies: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                message: { type: 'string', required: true },
                field: { type: 'string' },
                value: { type: 'number' },
                assets: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                liabilities: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                equity: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                liabilitiesAndEquity: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                reported: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                computed: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                difference: { oneOf: [{ type: 'number' }, { type: 'null' }] },
                netIncome: { type: 'number' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `statement: ${value.ok ? 'balanced' : 'review needed'} — ${value.summary.total} findings (${value.summary.high} high), ${value.anomalies.length} anomalies`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const statement = await loadStatement(args)
      return {
        ...checkStatement(statement, { tolerance: args?.tolerance }),
        anomalies: anomalies(statement, { tolerance: args?.tolerance }),
      }
    },
    presentCall: (args) => ({ card: 'generic', title: 'Check financial statement', kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'statement_ratios',
    description:
      'Compute debt ratio (liabilities/assets), net margin (net income/revenue) and expense ratio (expenses/revenue) from a financial statement. Zero denominators return null.',
    parameters: {
      statement: { type: 'object', additionalProperties: true, description: 'Inline statement object.' },
      statementPath: { type: 'string', description: 'Path to a statement JSON file; used when statement is absent.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          totals: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              assets: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              liabilities: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              equity: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              revenue: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              expenses: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              netIncome: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
            },
          },
          ratios: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              debtRatio: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              netMargin: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              expenseRatio: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `debt ${value.ratios.debtRatio ?? 'n/a'}, net margin ${value.ratios.netMargin ?? 'n/a'}, expense ${value.ratios.expenseRatio ?? 'n/a'}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const result = ratios(await loadStatement(args))
      return {
        totals: {
          assets: result.assets,
          liabilities: result.liabilities,
          equity: result.equity,
          revenue: result.revenue,
          expenses: result.expenses,
          netIncome: result.netIncome,
        },
        ratios: {
          debtRatio: result.debtRatio,
          netMargin: result.netMargin,
          expenseRatio: result.expenseRatio,
        },
      }
    },
    presentCall: (args) => ({ card: 'generic', title: 'Statement ratios', kind: 'other', rawInput: args }),
  }))
}
