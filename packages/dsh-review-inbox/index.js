import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  decide,
  enqueue,
  isOverdue,
  normalizeQueue,
  summarizeQueue,
} from './lib/logic.js'

export const name = 'dsh-review-inbox'
export const inject = ['tools']

const DEFAULT_QUEUE_PATH = '.dsh-review/queue.json'

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') return fallback
    throw error
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmp, file)
}

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

function queueFile(args) {
  const raw = typeof args?.queuePath === 'string' && args.queuePath.trim()
    ? args.queuePath.trim()
    : DEFAULT_QUEUE_PATH
  return resolveMaybe(raw)
}

function limitOf(value, fallback, max) {
  const number = Number(value ?? fallback)
  if (!Number.isFinite(number)) return fallback
  return Math.max(1, Math.min(max, Math.trunc(number)))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'review_enqueue',
    description:
      'Add one item to the local human-review queue and return its id, status, risk, assignee, and SLA deadline. Reusing an id replaces that item.',
    parameters: {
      title: { type: 'string', required: true, description: 'Short human-readable review title.' },
      id: { type: 'string', description: 'Explicit item id; generated when omitted.' },
      sessionId: { type: 'string', description: 'Originating session id.' },
      risk: {
        type: 'string',
        enum: ['low', 'medium', 'high', 'critical'],
        description: 'Risk level; defaults to medium.',
      },
      assignee: { type: 'string', description: 'Reviewer name; empty means unassigned.' },
      slaDue: { type: 'string', description: 'ISO-8601 SLA deadline.' },
      createdAt: { type: 'string', description: 'ISO-8601 creation time; defaults to now.' },
      queuePath: { type: 'string', description: 'Queue JSON path; defaults to .dsh-review/queue.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          title: { type: 'string', required: true },
          status: { type: 'string', required: true },
          risk: { type: 'string', required: true },
          assignee: { type: 'string', required: true },
          slaDue: { type: 'string', required: true },
          createdAt: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          replaced: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `review ${value.id}: ${value.title} [${value.risk}] -> ${value.assignee || 'unassigned'} (${value.total} queued${value.replaced ? ', replaced' : ''})`,
      }],
    },
    async execute(args) {
      const file = queueFile(args)
      const queue = await readJson(file, { items: [] })
      const createdAt = typeof args?.createdAt === 'string' && args.createdAt.trim()
        ? args.createdAt.trim()
        : new Date().toISOString()
      const result = enqueue(queue, { ...args, createdAt })
      await writeJson(file, result.queue)
      return {
        id: result.item.id,
        title: result.item.title,
        status: result.item.status,
        risk: result.item.risk,
        assignee: result.item.assignee,
        slaDue: result.item.slaDue,
        createdAt: result.item.createdAt,
        total: result.queue.items.length,
        replaced: !result.added,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Queue review: ${args?.title ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'review_list',
    description:
      'List queued review items with filters, an overdue count, per-assignee grouping, and per-status totals.',
    parameters: {
      queuePath: { type: 'string', description: 'Queue JSON path; defaults to .dsh-review/queue.json.' },
      status: { type: 'string', enum: ['pending', 'approved', 'rejected'], description: 'Filter by status.' },
      assignee: { type: 'string', description: 'Filter by exact assignee.' },
      overdue: { type: 'boolean', description: 'true: only overdue; false: only not overdue; omit for all.' },
      now: { type: 'string', description: 'ISO-8601 reference time; defaults to now.' },
      limit: { type: 'integer', description: 'Maximum items to return; defaults to 20.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          overdue: { type: 'integer', required: true },
          byAssignee: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                assignee: { type: 'string', required: true },
                count: { type: 'integer', required: true },
                overdue: { type: 'integer', required: true },
              },
            },
          },
          byStatus: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                status: { type: 'string', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                title: { type: 'string', required: true },
                sessionId: { type: 'string', required: true },
                risk: { type: 'string', required: true },
                assignee: { type: 'string', required: true },
                slaDue: { type: 'string', required: true },
                status: { type: 'string', required: true },
                createdAt: { type: 'string', required: true },
                commentCount: { type: 'integer', required: true },
                overdue: { type: 'boolean', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `review queue: ${value.total} item(s), ${value.overdue} overdue across ${value.byAssignee.length} assignee(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = queueFile(args)
      const queue = normalizeQueue(await readJson(file, { items: [] }))
      const now = typeof args?.now === 'string' && args.now.trim() ? args.now.trim() : new Date().toISOString()
      const summary = summarizeQueue(queue, {
        status: args?.status,
        assignee: args?.assignee,
        overdue: args?.overdue,
        now,
      })
      const limit = limitOf(args?.limit, 20, 200)
      return {
        total: summary.total,
        overdue: summary.overdue,
        byAssignee: summary.byAssignee,
        byStatus: summary.byStatus,
        items: summary.items.slice(0, limit).map((item) => ({
          id: item.id,
          title: item.title,
          sessionId: item.sessionId,
          risk: item.risk,
          assignee: item.assignee,
          slaDue: item.slaDue,
          status: item.status,
          createdAt: item.createdAt,
          commentCount: item.comments.length,
          overdue: isOverdue(item, now),
        })),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.status ? `List ${args.status} reviews` : 'List review queue',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'review_decide',
    description:
      'Record an approve, reject, or defer decision on one review item and append the note to its comment history.',
    parameters: {
      id: { type: 'string', required: true, description: 'Review item id.' },
      decision: {
        type: 'string',
        required: true,
        enum: ['approve', 'reject', 'defer'],
        description: 'approve and reject change status; defer keeps the item pending.',
      },
      note: { type: 'string', description: 'Decision note stored in the comment history.' },
      now: { type: 'string', description: 'ISO-8601 decision time; defaults to now.' },
      queuePath: { type: 'string', description: 'Queue JSON path; defaults to .dsh-review/queue.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          status: { type: 'string', required: true },
          decision: { type: 'string', required: true },
          changed: { type: 'boolean', required: true },
          commentCount: { type: 'integer', required: true },
          total: { type: 'integer', required: true },
          overdue: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `review ${value.id}: ${value.decision} -> ${value.status}; ${value.overdue} overdue of ${value.total}`,
      }],
    },
    async execute(args) {
      const file = queueFile(args)
      const queue = normalizeQueue(await readJson(file, { items: [] }))
      const now = typeof args?.now === 'string' && args.now.trim() ? args.now.trim() : new Date().toISOString()
      const result = decide(queue, { id: args?.id, decision: args?.decision, note: args?.note, now })
      if (result.error === 'not-found') throw new Error(`review item not found: ${args?.id ?? ''}`)
      if (result.error) throw new Error(`invalid decision: ${args?.decision ?? ''}`)
      await writeJson(file, result.queue)
      const summary = summarizeQueue(result.queue, { now })
      return {
        id: result.item.id,
        status: result.item.status,
        decision: String(args?.decision ?? ''),
        changed: result.changed,
        commentCount: result.item.comments.length,
        total: summary.total,
        overdue: summary.overdue,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Decide review: ${args?.id ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
