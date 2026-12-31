import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { diffRuns, parseTraceText } from './lib/logic.js'
import { resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-run-diff'
export const inject = ['tools']

const DEFAULT_A_PATH = '.dsh-run-diff/a.json'
const DEFAULT_B_PATH = '.dsh-run-diff/b.json'

function runSummarySchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      steps: { type: 'integer', required: true },
      tokensIn: { type: 'number', required: true },
      tokensOut: { type: 'number', required: true },
      durationMs: { type: 'number', required: true },
      failures: { type: 'integer', required: true },
      malformed: { type: 'integer', required: true },
    },
  }
}

function metricDeltaSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      from: { type: 'number', required: true },
      to: { type: 'number', required: true },
      delta: { type: 'number', required: true },
    },
  }
}

function toolStatSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      tool: { type: 'string', required: true },
      calls: { type: 'integer', required: true },
      failures: { type: 'integer', required: true },
      durationMs: { type: 'number', required: true },
    },
  }
}

function failureChangeSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      key: { type: 'string', required: true },
      from: { type: 'integer', required: true },
      to: { type: 'integer', required: true },
      delta: { type: 'integer', required: true },
    },
  }
}

function signed(value) {
  const number = Number(value) || 0
  return number > 0 ? `+${number}` : String(number)
}

async function loadTrace(args, inlineKey, pathKey, fallback) {
  const inline = args?.[inlineKey]
  if (Array.isArray(inline) || (inline && typeof inline === 'object')) return inline

  const raw = typeof args?.[pathKey] === 'string' && args[pathKey].trim()
    ? args[pathKey].trim()
    : fallback
  const file = resolveMaybe(process.cwd(), raw)
  try {
    return parseTraceText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`trace file not found: ${file}`)
    throw error
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'diff_runs',
    description:
      'Compare two agent run traces from JSON/JSONL files or inline events. Returns steps, token, and duration deltas; tool calls added, removed, and changed; failure changes; and the largest changes.',
    parameters: {
      aPath: { type: 'string', description: 'Baseline trace JSON or JSONL path; defaults to .dsh-run-diff/a.json.' },
      a: {
        oneOf: [
          { type: 'array', items: { type: 'object', additionalProperties: true } },
          { type: 'object', additionalProperties: true },
        ],
        description: 'Inline baseline trace (event array or { events }); overrides aPath.',
      },
      bPath: { type: 'string', description: 'Comparison trace JSON or JSONL path; defaults to .dsh-run-diff/b.json.' },
      b: {
        oneOf: [
          { type: 'array', items: { type: 'object', additionalProperties: true } },
          { type: 'object', additionalProperties: true },
        ],
        description: 'Inline comparison trace (event array or { events }); overrides bPath.',
      },
      limit: { type: 'integer', description: 'Maximum top changes to return, 1-50; defaults to 5.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          a: { ...runSummarySchema(), required: true },
          b: { ...runSummarySchema(), required: true },
          delta: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              steps: { type: 'integer', required: true },
              tokensIn: { type: 'number', required: true },
              tokensOut: { type: 'number', required: true },
              durationMs: { type: 'number', required: true },
            },
          },
          tools: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              added: { type: 'array', required: true, items: toolStatSchema() },
              removed: { type: 'array', required: true, items: toolStatSchema() },
              changed: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    tool: { type: 'string', required: true },
                    calls: { ...metricDeltaSchema(), required: true },
                    failures: { ...metricDeltaSchema(), required: true },
                    durationMs: { ...metricDeltaSchema(), required: true },
                  },
                },
              },
              unchanged: { type: 'integer', required: true },
            },
          },
          failures: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              from: { type: 'integer', required: true },
              to: { type: 'integer', required: true },
              delta: { type: 'integer', required: true },
              added: { type: 'array', required: true, items: failureChangeSchema() },
              removed: { type: 'array', required: true, items: failureChangeSchema() },
              changed: { type: 'array', required: true, items: failureChangeSchema() },
            },
          },
          topChanges: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                kind: { type: 'string', required: true, enum: ['metric', 'tool'] },
                unit: { type: 'string', required: true },
                from: { type: 'number', required: true },
                to: { type: 'number', required: true },
                delta: { type: 'number', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: [
          `run diff: steps ${signed(value.delta.steps)}`,
          `tokens ${signed(value.delta.tokensIn)} in / ${signed(value.delta.tokensOut)} out`,
          `duration ${signed(value.delta.durationMs)} ms`,
          `failures ${signed(value.failures.delta)}`,
          `tools +${value.tools.added.length}/-${value.tools.removed.length}/~${value.tools.changed.length}`,
          `${value.topChanges.length} top changes`,
        ].join('; '),
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const a = await loadTrace(args, 'a', 'aPath', DEFAULT_A_PATH)
      const b = await loadTrace(args, 'b', 'bPath', DEFAULT_B_PATH)
      const limit = Number.isFinite(Number(args?.limit))
        ? Math.max(1, Math.min(50, Math.trunc(Number(args.limit))))
        : undefined
      return diffRuns(a, b, { top: limit })
    },
    presentCall: () => ({ card: 'generic', title: 'Compare runs', kind: 'other' }),
  }))
}
