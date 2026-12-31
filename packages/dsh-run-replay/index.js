import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { diffReplay, parseReplayText, planReplay } from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-run-replay'
export const inject = ['tools']

const DEFAULT_TRACE_PATH = '.dsh-run-replay/trace.jsonl'
const DEFAULT_PLAN_PATH = '.dsh-run-replay/plan.json'
const DEFAULT_ACTUAL_PATH = '.dsh-run-replay/actual.json'

function traceFile(args) {
  return resolveMaybe(process.cwd(), args?.tracePath ?? DEFAULT_TRACE_PATH)
}

function planFile(args) {
  return resolveMaybe(process.cwd(), args?.planPath ?? DEFAULT_PLAN_PATH)
}

function actualFile(args) {
  return resolveMaybe(process.cwd(), args?.actualPath ?? DEFAULT_ACTUAL_PATH)
}

async function loadEvents(args) {
  if (Array.isArray(args?.events)) return args.events
  const file = traceFile(args)
  try {
    return parseReplayText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`trace file not found: ${file}`)
    throw error
  }
}

async function loadPlan(args) {
  if (args?.plan && typeof args.plan === 'object') return args.plan
  const file = planFile(args)
  const plan = await readJson(file, null)
  if (!plan) throw new Error(`replay plan not found: ${file}; run replay_plan first or pass plan`)
  return plan
}

async function loadActual(args) {
  if (Array.isArray(args?.actual)) return args.actual
  const file = actualFile(args)
  try {
    return parseReplayText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`actual results not found: ${file}`)
    throw error
  }
}

function stepSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      step: { type: 'integer', required: true },
      tool: { type: 'string', required: true },
      eventIndex: { type: 'integer', required: true },
      ts: { type: 'string', required: true },
      args: {
        type: 'object',
        required: true,
        additionalProperties: false,
        properties: {
          keys: { type: 'array', required: true, items: { type: 'string' } },
          chars: { type: 'integer', required: true },
          preview: { type: 'string', required: true },
          hash: { type: 'string', required: true },
        },
      },
      expected: {
        type: 'object',
        required: true,
        additionalProperties: false,
        properties: {
          status: { type: 'string', required: true },
          resultHash: { type: 'string', required: true },
          errorHash: { type: 'string', required: true },
        },
      },
    },
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'replay_plan',
    description:
      'Turn a run trace into replayable tool-call steps: tool name, argument summary and hash, and expected result/error hashes. Writes the plan to planPath unless dryRun is true.',
    parameters: {
      tracePath: { type: 'string', description: 'Trace JSON/JSONL path; defaults to .dsh-run-replay/trace.jsonl.' },
      events: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline trace events; overrides tracePath.' },
      planPath: { type: 'string', description: 'Plan output path; defaults to .dsh-run-replay/plan.json.' },
      dryRun: { type: 'boolean', description: 'When true, return the plan without writing a file.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          skipped: { type: 'integer', required: true },
          tools: { type: 'array', required: true, items: { type: 'string' } },
          planPath: { type: 'string', required: true },
          written: { type: 'boolean', required: true },
          steps: { type: 'array', required: true, items: stepSchema() },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `replay plan: ${value.total} steps (${value.tools.join(', ') || 'none'})${value.written ? ` -> ${value.planPath}` : ' (dry run)'}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const plan = planReplay(await loadEvents(args))
      const file = planFile(args)
      const written = args?.dryRun !== true
      if (written) await writeJson(file, plan)
      return {
        total: plan.total,
        malformed: plan.malformed,
        skipped: plan.skipped,
        tools: plan.tools,
        planPath: file,
        written,
        steps: plan.steps,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.tracePath ? `Plan replay: ${args.tracePath}` : 'Plan run replay',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'replay_diff',
    description:
      'Compare a replay plan with actual tool calls. Returns missing steps, out-of-order steps, result-hash mismatches, and unexpected extra calls, with counts and an overall ok flag.',
    parameters: {
      planPath: { type: 'string', description: 'Plan JSON path; defaults to .dsh-run-replay/plan.json.' },
      plan: { type: 'object', additionalProperties: true, description: 'Inline plan (for example { steps: [...] }); overrides planPath.' },
      actualPath: { type: 'string', description: 'Actual results JSON/JSONL path; defaults to .dsh-run-replay/actual.json.' },
      actual: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline actual calls or events; overrides actualPath.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          expected: { type: 'integer', required: true },
          actual: { type: 'integer', required: true },
          counts: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              missing: { type: 'integer', required: true },
              order: { type: 'integer', required: true },
              mismatch: { type: 'integer', required: true },
              unexpected: { type: 'integer', required: true },
            },
          },
          missing: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'integer', required: true },
                tool: { type: 'string', required: true },
              },
            },
          },
          order: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'integer', required: true },
                tool: { type: 'string', required: true },
                expectedAt: { type: 'integer', required: true },
                foundAt: { type: 'integer', required: true },
                skipped: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          mismatch: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'integer', required: true },
                tool: { type: 'string', required: true },
                expectedHash: { type: 'string', required: true },
                actualHash: { type: 'string', required: true },
                reason: { type: 'string', required: true, enum: ['result-mismatch', 'missing-result'] },
              },
            },
          },
          unexpected: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                index: { type: 'integer', required: true },
                tool: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `replay diff ${value.ok ? 'OK' : 'DIFF'}: ${value.expected} expected, ${value.actual} actual; ${value.counts.missing} missing, ${value.counts.order} out of order, ${value.counts.mismatch} mismatched, ${value.counts.unexpected} unexpected`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return diffReplay(await loadPlan(args), await loadActual(args))
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.planPath ? `Diff replay: ${args.planPath}` : 'Diff run replay',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
