import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { failures, parseTraceText, summarize } from './lib/logic.js'
import { clamp, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-run-trace'
export const inject = ['tools']

const DEFAULT_TRACE_PATH = '.dsh-run-trace/trace.jsonl'

function traceFile(args) {
  return resolveMaybe(process.cwd(), args?.tracePath ?? DEFAULT_TRACE_PATH)
}

async function loadEvents(args) {
  if (Array.isArray(args?.events)) return args.events
  const file = traceFile(args)
  try {
    return parseTraceText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`trace file not found: ${file}`)
    throw error
  }
}

function limitOr(value, fallback, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.floor(clamp(number, 1, max))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'trace_summarize',
    description:
      'Summarize an agent run trace from a JSON/JSONL file or inline events. Returns event and tool-call counts, duration, token totals, failure count, status buckets, and the five slowest tools.',
    parameters: {
      tracePath: { type: 'string', description: 'Trace JSON or JSONL path; defaults to .dsh-run-trace/trace.jsonl.' },
      events: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline events; overrides tracePath.' },
      limit: { type: 'integer', description: 'Summarize only the most recent N events; defaults to all.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          durationMs: { type: 'number', required: true },
          tokensIn: { type: 'number', required: true },
          tokensOut: { type: 'number', required: true },
          toolCalls: { type: 'integer', required: true },
          failures: { type: 'integer', required: true },
          byStatus: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              ok: { type: 'integer', required: true },
              error: { type: 'integer', required: true },
              other: { type: 'integer', required: true },
            },
          },
          slowestTools: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                tool: { type: 'string', required: true },
                calls: { type: 'integer', required: true },
                durationMs: { type: 'number', required: true },
                maxDurationMs: { type: 'number', required: true },
                failures: { type: 'integer', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `trace: ${value.total} events, ${value.toolCalls} tool calls, ${value.failures} failures, ${value.durationMs} ms, ${value.tokensIn}/${value.tokensOut} tokens; slowest: ${value.slowestTools[0]?.tool ?? 'none'}${value.slowestTools[0] ? ` (${value.slowestTools[0].durationMs} ms)` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let events = await loadEvents(args)
      if (args?.limit !== undefined) events = events.slice(-limitOr(args.limit, events.length, 100000))
      const summary = summarize(events)
      return {
        total: summary.total,
        malformed: summary.malformed,
        durationMs: summary.durationMs,
        tokensIn: summary.tokensIn,
        tokensOut: summary.tokensOut,
        toolCalls: summary.toolCalls,
        failures: summary.failures,
        byStatus: summary.byStatus,
        slowestTools: summary.slowestTools,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.tracePath ? `Summarize trace: ${args.tracePath}` : 'Summarize run trace',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'trace_failures',
    description:
      'List failed events from an agent run trace and classify each as timeout, permission, tool, model, context, or unknown. Returns per-category counts and the most recent failures.',
    parameters: {
      tracePath: { type: 'string', description: 'Trace JSON or JSONL path; defaults to .dsh-run-trace/trace.jsonl.' },
      events: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline events; overrides tracePath.' },
      limit: { type: 'integer', description: 'Maximum failures to return; defaults to 20.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          byCategory: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              timeout: { type: 'integer', required: true },
              permission: { type: 'integer', required: true },
              tool: { type: 'integer', required: true },
              model: { type: 'integer', required: true },
              context: { type: 'integer', required: true },
              unknown: { type: 'integer', required: true },
            },
          },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                index: { type: 'integer', required: true },
                ts: { type: 'string', required: true },
                type: { type: 'string', required: true },
                tool: { type: 'string', required: true },
                status: { type: 'string', required: true },
                category: { type: 'string', required: true },
                durationMs: { type: 'number', required: true },
                error: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `trace failures: ${value.total}${value.total ? ` (${Object.entries(value.byCategory).filter(([, count]) => count > 0).map(([category, count]) => `${count} ${category}`).join(', ')})` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const report = failures(await loadEvents(args))
      const limit = limitOr(args?.limit, 20, 200)
      return {
        total: report.total,
        byCategory: report.byCategory,
        items: report.items.slice(-limit),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.tracePath ? `Trace failures: ${args.tracePath}` : 'List trace failures',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
