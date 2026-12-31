import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  DEFAULT_STAGES,
  extractTimeline,
  findGaps,
  sortTimeline,
  toCsv,
  toMarkdown,
} from './lib/logic.js'

export const name = 'dsh-litigation-timeline'
export const inject = ['tools']

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

async function readJson(file) {
  const text = await fs.readFile(file, 'utf8')
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`timeline is not valid JSON: ${file}`)
  }
}

function timelineFromJson(value, file) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object' && Array.isArray(value.events)) return value.events
  throw new Error(`timeline JSON must be an array or { events: [...] }: ${file}`)
}

async function loadTimeline(args) {
  if (Array.isArray(args?.timeline)) return args.timeline
  if (args?.timelinePath) {
    const file = resolveMaybe(args.timelinePath)
    return timelineFromJson(await readJson(file), file)
  }
  throw new Error('timeline or timelinePath is required')
}

async function loadText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) return fs.readFile(resolveMaybe(args.textPath), 'utf8')
  throw new Error('text or textPath is required')
}

function bounds(events) {
  const sorted = sortTimeline(events)
  return {
    events: sorted,
    count: sorted.length,
    firstDate: sorted[0]?.date ?? '',
    lastDate: sorted[sorted.length - 1]?.date ?? '',
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'timeline_extract',
    description:
      'Extract dated events from text and return them in chronological order. Recognises 2026-01-02, 2026年1月2日, Jan 2, 2026, and 2 January 2026. Event text is the remainder of the date line; a leading…',
    parameters: {
      text: { type: 'string', description: 'Inline text to scan.' },
      textPath: { type: 'string', description: 'Path to a UTF-8 file; ignored when text is supplied.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          events: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                date: { type: 'string', required: true },
                text: { type: 'string', required: true },
                raw: { type: 'string', required: true },
                line: { type: 'integer', required: true },
                index: { type: 'integer', required: true },
              },
            },
          },
          count: { type: 'integer', required: true },
          firstDate: { type: 'string', required: true },
          lastDate: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.count === 0
          ? 'timeline extract: no dated events found'
          : `timeline extract: ${value.count} event(s), ${value.firstDate} → ${value.lastDate}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { events, count, firstDate, lastDate } = bounds(extractTimeline(await loadText(args)))
      return { events, count, firstDate, lastDate }
    },
    presentCall: () => ({ card: 'generic', title: 'Extract litigation timeline', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'timeline_gaps',
    description:
      'Check a timeline for the largest gap between consecutive events and for expected litigation stages that never appear. Accepts a timeline array, a { events } JSON file, or extracted text.',
    parameters: {
      timeline: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Timeline events with date and text.' },
      timelinePath: { type: 'string', description: 'Path to a timeline JSON array or { events } file; ignored when timeline is supplied.' },
      stages: {
        type: 'array',
        items: {
          oneOf: [
            { type: 'string' },
            { type: 'object', additionalProperties: true },
          ],
        },
        description: 'Expected stage names, or { stage, aliases } objects; defaults to the standard six litigation stages.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          events: { type: 'integer', required: true },
          firstDate: { type: 'string', required: true },
          lastDate: { type: 'string', required: true },
          spanDays: { type: 'integer', required: true },
          largestGapDays: { type: 'integer', required: true },
          gaps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                from: { type: 'string', required: true },
                to: { type: 'string', required: true },
                days: { type: 'integer', required: true },
                fromEvent: { type: 'string', required: true },
                toEvent: { type: 'string', required: true },
              },
            },
          },
          matchedStages: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stage: { type: 'string', required: true },
                date: { type: 'string', required: true },
                text: { type: 'string', required: true },
              },
            },
          },
          missingStages: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stage: { type: 'string', required: true },
                keywords: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          missingStageNames: { type: 'array', required: true, items: { type: 'string' } },
          stageCoverage: { type: 'integer', required: true },
          expectedStages: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `timeline gaps: ${value.events} event(s), ${value.spanDays} days, largest gap ${value.largestGapDays} days; ${value.missingStages.length} stage(s) missing, coverage ${value.stageCoverage}%`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const timeline = await loadTimeline(args)
      const stages = Array.isArray(args?.stages) && args.stages.length > 0 ? args.stages : DEFAULT_STAGES
      const report = findGaps(timeline, stages)
      return {
        ...report,
        missingStageNames: report.missingStages.map((stage) => stage.stage),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Find litigation timeline gaps', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'timeline_export',
    description:
      'Export a timeline as a Markdown table or CSV. Returns the content, and writes it to outputPath when supplied. CSV cells beginning with a formula character are prefixed with an apostrophe.',
    parameters: {
      timeline: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Timeline events with date and text.' },
      timelinePath: { type: 'string', description: 'Path to a timeline JSON array or { events } file; ignored when timeline is supplied.' },
      format: { type: 'string', enum: ['md', 'csv'], description: 'md (default) or csv.' },
      outputPath: { type: 'string', description: 'Optional file to write; when omitted only the content is returned.' },
      title: { type: 'string', description: 'Markdown heading; defaults to Litigation timeline.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          format: { type: 'string', required: true },
          content: { type: 'string', required: true },
          count: { type: 'integer', required: true },
          outputPath: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `timeline export: ${value.count} event(s) as ${value.format}${value.outputPath ? ` → ${value.outputPath}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => !args?.outputPath,
    async execute(args) {
      const events = await loadTimeline(args)
      const format = args?.format === 'csv' ? 'csv' : 'md'
      const content = format === 'csv' ? toCsv(events) : toMarkdown(events, { title: args?.title })
      const result = { format, content, count: sortTimeline(events).length }
      if (args?.outputPath) {
        const file = resolveMaybe(args.outputPath)
        await fs.mkdir(path.dirname(file), { recursive: true })
        await fs.writeFile(file, content, 'utf8')
        result.outputPath = file
      }
      return result
    },
    presentCall: (args) => ({ card: 'generic', title: `Export timeline as ${args.format ?? 'md'}`, kind: 'other' }),
  }))
}
