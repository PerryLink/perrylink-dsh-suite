import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  acceptHandoff,
  createHandoff,
  listHandoffs,
  normalizeStore,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-task-handoff'
export const inject = ['tools']

const DEFAULT_STATE = '.dsh-handoff/handoffs.json'

function storeFile(args) {
  const raw = typeof args?.path === 'string' && args.path.trim()
    ? args.path.trim()
    : DEFAULT_STATE
  return resolveMaybe(process.cwd(), raw)
}

async function loadStore(args) {
  const file = storeFile(args)
  return { file, store: normalizeStore(await readJson(file, { version: 1, handoffs: [] })) }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'handoff_create',
    description:
      'Create one structured task handoff and append it to the local store. Returns the normalized handoff, including its id, status, and total stored handoffs.',
    parameters: {
      task: { type: 'string', required: true, description: 'Short task title being handed off.' },
      from: { type: 'string', description: 'Agent or person handing off the task.' },
      to: { type: 'string', description: 'Agent or person receiving the task.' },
      goal: { type: 'string', description: 'The outcome the receiver should achieve.' },
      done: { type: 'array', items: { type: 'string' }, description: 'Work already completed.' },
      pending: { type: 'array', items: { type: 'string' }, description: 'Work still to do.' },
      files: { type: 'array', items: { type: 'string' }, description: 'Relevant file paths.' },
      decisions: { type: 'array', items: { type: 'string' }, description: 'Decisions the receiver must honor.' },
      id: { type: 'string', description: 'Explicit handoff id; generated when omitted.' },
      createdAt: { type: 'string', description: 'ISO-8601 creation time; defaults to now.' },
      path: { type: 'string', description: 'Handoff store JSON path; defaults to .dsh-handoff/handoffs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          handoff: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              task: { type: 'string', required: true },
              from: { type: 'string', required: true },
              to: { type: 'string', required: true },
              context: {
                type: 'object',
                required: true,
                additionalProperties: false,
                properties: {
                  goal: { type: 'string', required: true },
                  done: { type: 'array', required: true, items: { type: 'string' } },
                  pending: { type: 'array', required: true, items: { type: 'string' } },
                  files: { type: 'array', required: true, items: { type: 'string' } },
                  decisions: { type: 'array', required: true, items: { type: 'string' } },
                },
              },
              createdAt: { type: 'string', required: true },
              status: { type: 'string', required: true },
              acceptedAt: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
              acceptedBy: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
            },
          },
          total: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `handoff ${value.handoff.id}: ${value.handoff.task} (${value.handoff.from || '?'} -> ${value.handoff.to || '?'}) [${value.handoff.status}]; ${value.total} total`,
      }],
    },
    async execute(args) {
      const handoff = createHandoff({
        task: args?.task,
        from: args?.from,
        to: args?.to,
        context: {
          goal: args?.goal,
          done: args?.done,
          pending: args?.pending,
          files: args?.files,
          decisions: args?.decisions,
        },
        id: args?.id,
        createdAt: args?.createdAt,
      })
      if (!handoff) throw new Error('task is required')
      const { file, store } = await loadStore(args)
      if (store.handoffs.some((item) => item.id === handoff.id)) {
        throw new Error(`handoff already exists: ${handoff.id}`)
      }
      store.handoffs.push(handoff)
      await writeJson(file, store)
      return { handoff, total: store.handoffs.length }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Create handoff: ${args.task}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'handoff_accept',
    description:
      'Mark a stored handoff accepted and record the acceptance time and acceptor. Re-accepting is idempotent.',
    parameters: {
      id: { type: 'string', required: true, description: 'Handoff id to accept.' },
      by: { type: 'string', description: 'Acceptor; defaults to the handoff recipient.' },
      acceptedAt: { type: 'string', description: 'ISO-8601 acceptance time; defaults to now.' },
      path: { type: 'string', description: 'Handoff store JSON path; defaults to .dsh-handoff/handoffs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          handoff: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              task: { type: 'string', required: true },
              from: { type: 'string', required: true },
              to: { type: 'string', required: true },
              context: {
                type: 'object',
                required: true,
                additionalProperties: false,
                properties: {
                  goal: { type: 'string', required: true },
                  done: { type: 'array', required: true, items: { type: 'string' } },
                  pending: { type: 'array', required: true, items: { type: 'string' } },
                  files: { type: 'array', required: true, items: { type: 'string' } },
                  decisions: { type: 'array', required: true, items: { type: 'string' } },
                },
              },
              createdAt: { type: 'string', required: true },
              status: { type: 'string', required: true },
              acceptedAt: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
              acceptedBy: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
            },
          },
          total: { type: 'integer', required: true },
          alreadyAccepted: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `handoff ${value.handoff.id} ${value.alreadyAccepted ? 'was already accepted' : 'accepted'} by ${value.handoff.acceptedBy || 'unknown'}`,
      }],
    },
    async execute(args) {
      const { file, store } = await loadStore(args)
      const found = store.handoffs.find((item) => item.id === args.id)
      if (!found) throw new Error(`handoff not found: ${args.id}`)
      const alreadyAccepted = found.status === 'accepted'
      const updated = acceptHandoff(found, { by: args?.by, acceptedAt: args?.acceptedAt })
      store.handoffs = store.handoffs.map((item) => (item.id === updated.id ? updated : item))
      await writeJson(file, store)
      return { handoff: updated, total: store.handoffs.length, alreadyAccepted }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Accept handoff ${args.id}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'handoff_list',
    description:
      'List stored handoffs, newest first, with optional status, sender, recipient, and text filters.',
    parameters: {
      status: { type: 'string', enum: ['pending', 'accepted'], description: 'Filter by status.' },
      to: { type: 'string', description: 'Filter by recipient (case-insensitive).' },
      from: { type: 'string', description: 'Filter by sender (case-insensitive).' },
      q: { type: 'string', description: 'Case-insensitive text search over task, goal, and files.' },
      limit: { type: 'integer', description: 'Maximum handoffs to return; defaults to 50.' },
      path: { type: 'string', description: 'Handoff store JSON path; defaults to .dsh-handoff/handoffs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          returned: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                task: { type: 'string', required: true },
                from: { type: 'string', required: true },
                to: { type: 'string', required: true },
                context: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    goal: { type: 'string', required: true },
                    done: { type: 'array', required: true, items: { type: 'string' } },
                    pending: { type: 'array', required: true, items: { type: 'string' } },
                    files: { type: 'array', required: true, items: { type: 'string' } },
                    decisions: { type: 'array', required: true, items: { type: 'string' } },
                  },
                },
                createdAt: { type: 'string', required: true },
                status: { type: 'string', required: true },
                acceptedAt: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
                acceptedBy: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `handoffs: ${value.returned} of ${value.total} shown`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { store } = await loadStore(args)
      const items = listHandoffs(store, args)
      return { total: store.handoffs.length, returned: items.length, items }
    },
    presentCall: () => ({ card: 'generic', title: 'List handoffs', kind: 'other' }),
  }))
}
