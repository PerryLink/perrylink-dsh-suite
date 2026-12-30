import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { checkPathway, variance } from './lib/logic.js'

export const name = 'dsh-clinical-pathway'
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

async function loadPathway(args) {
  if (args?.pathway && typeof args.pathway === 'object' && !Array.isArray(args.pathway)) return args.pathway
  if (!args?.pathwayPath) throw new Error('pathway or pathwayPath is required')
  return readJson(resolveMaybe(process.cwd(), args.pathwayPath))
}

async function loadActual(args) {
  if (args?.actual && typeof args.actual === 'object' && !Array.isArray(args.actual)) return args.actual
  if (args?.actualPath) return readJson(resolveMaybe(process.cwd(), args.actualPath))
  return { events: [] }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'pathway_check',
    description:
      'Check a clinical pathway against the recorded events: completed, missing required, missing optional, unexpected steps, chronological order issues, late steps and completion rate.',
    parameters: {
      pathway: { type: 'object', additionalProperties: true, description: 'Inline pathway object.' },
      pathwayPath: { type: 'string', description: 'Path to a pathway JSON file; used when pathway is absent.' },
      actual: { type: 'object', additionalProperties: true, description: 'Inline actual events object; defaults to no events.' },
      actualPath: { type: 'string', description: 'Path to an actual-events JSON file; used when actual is absent.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pathway: { type: 'string', required: true },
          ok: { type: 'boolean', required: true },
          total: { type: 'integer', required: true },
          completed: { type: 'array', required: true, items: { type: 'string' } },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          optionalMissing: { type: 'array', required: true, items: { type: 'string' } },
          unexpected: { type: 'array', required: true, items: { type: 'string' } },
          orderIssues: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stepId: { type: 'string', required: true },
                afterStepId: { type: 'string', required: true },
                day: { type: 'number', required: true },
                afterDay: { type: 'number', required: true },
              },
            },
          },
          late: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stepId: { type: 'string', required: true },
                expectedDays: { type: 'number', required: true },
                actualDay: { type: 'number', required: true },
                deviationDays: { type: 'number', required: true },
              },
            },
          },
          completionRate: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `pathway ${value.pathway || '(unnamed)'}: ${value.completionRate}% complete, ${value.missing.length} missing, ${value.orderIssues.length} order issues`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return checkPathway(await loadPathway(args), await loadActual(args))
    },
    presentCall: (args) => ({ card: 'generic', title: 'Check clinical pathway', kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'pathway_variance',
    description:
      'Compare actual clinical-pathway days with expected days. Returns per-step deviations, delayed/early/on-time counts, unexplained variances with a reason placeholder, and totals.',
    parameters: {
      pathway: { type: 'object', additionalProperties: true, description: 'Inline pathway object.' },
      pathwayPath: { type: 'string', description: 'Path to a pathway JSON file; used when pathway is absent.' },
      actual: { type: 'object', additionalProperties: true, description: 'Inline actual events object; defaults to no events.' },
      actualPath: { type: 'string', description: 'Path to an actual-events JSON file; used when actual is absent.' },
      toleranceDays: { type: 'number', description: 'Days of deviation still counted as on time; defaults to 0.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pathway: { type: 'string', required: true },
          toleranceDays: { type: 'number', required: true },
          totalDeviationDays: { type: 'number', required: true },
          totalDelayDays: { type: 'number', required: true },
          delayed: { type: 'integer', required: true },
          early: { type: 'integer', required: true },
          onTime: { type: 'integer', required: true },
          unexplained: { type: 'integer', required: true },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          unexpected: { type: 'array', required: true, items: { type: 'string' } },
          steps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stepId: { type: 'string', required: true },
                expectedDays: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                actualDay: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                deviationDays: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                status: { type: 'string', required: true, enum: ['delayed', 'early', 'on-time', 'unknown'] },
                reason: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
                reasonRequired: { type: 'boolean', required: true },
                reasonPlaceholder: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `variance for ${value.pathway || '(unnamed)'}: ${value.delayed} delayed, ${value.early} early, ${value.unexplained} unexplained, net ${value.totalDeviationDays} days`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return variance(await loadPathway(args), await loadActual(args), { toleranceDays: args?.toleranceDays })
    },
    presentCall: (args) => ({ card: 'generic', title: 'Clinical pathway variance', kind: 'other', rawInput: args }),
  }))
}
