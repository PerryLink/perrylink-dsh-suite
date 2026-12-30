import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  checkHold,
  createHold,
  normalizeStore,
  releaseHold,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-legal-hold'
export const inject = ['tools']

const DEFAULT_STATE = '.dsh-legal-hold/holds.json'

function storeFile(args) {
  const raw = typeof args?.path === 'string' && args.path.trim()
    ? args.path.trim()
    : DEFAULT_STATE
  return resolveMaybe(process.cwd(), raw)
}

async function loadStore(args) {
  const file = storeFile(args)
  return { file, store: normalizeStore(await readJson(file, { version: 1, holds: [] })) }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'hold_create',
    description:
      'Create a legal hold for a matter with custodians, sources, and a start date, then append it to the local store. Returns the normalized hold and the total number of holds.',
    parameters: {
      matter: { type: 'string', required: true, description: 'Matter name or reference.' },
      custodians: { type: 'array', items: { type: 'string' }, description: 'People or teams subject to the hold.' },
      sources: { type: 'array', items: { type: 'string' }, description: 'Systems or repositories to preserve.' },
      startedAt: { type: 'string', description: 'ISO-8601 start date; defaults to now.' },
      notes: { type: 'string', description: 'Free-form scope or handling notes.' },
      id: { type: 'string', description: 'Explicit hold id; generated when omitted.' },
      path: { type: 'string', description: 'Hold store JSON path; defaults to .dsh-legal-hold/holds.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          hold: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              matter: { type: 'string', required: true },
              custodians: { type: 'array', required: true, items: { type: 'string' } },
              sources: { type: 'array', required: true, items: { type: 'string' } },
              startedAt: { type: 'string', required: true },
              releasedAt: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
              status: { type: 'string', required: true, enum: ['active', 'released'] },
              notes: { type: 'string', required: true },
            },
          },
          total: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `legal hold ${value.hold.id}: ${value.hold.matter} (${value.hold.custodians.length} custodians, ${value.hold.sources.length} sources) [${value.hold.status}]; ${value.total} total`,
      }],
    },
    async execute(args) {
      const hold = createHold({
        matter: args?.matter,
        custodians: args?.custodians,
        sources: args?.sources,
        startedAt: args?.startedAt,
        notes: args?.notes,
        id: args?.id,
      })
      if (!hold) throw new Error('matter is required')
      const { file, store } = await loadStore(args)
      if (store.holds.some((item) => item.id === hold.id)) {
        throw new Error(`legal hold already exists: ${hold.id}`)
      }
      store.holds.push(hold)
      await writeJson(file, store)
      return { hold, total: store.holds.length }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Create legal hold: ${args.matter}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'hold_check',
    description:
      'Check one hold, one hold by id, or every stored hold for missing custodians, sources, matter, and start date. Returns per-hold issues and an overall pass flag.',
    parameters: {
      hold: { type: 'object', additionalProperties: true, description: 'Inline hold to check; overrides the store.' },
      id: { type: 'string', description: 'Stored hold id to check. Omit to check every stored hold.' },
      path: { type: 'string', description: 'Hold store JSON path; defaults to .dsh-legal-hold/holds.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          checked: { type: 'integer', required: true },
          failed: { type: 'integer', required: true },
          results: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                matter: { type: 'string', required: true },
                status: { type: 'string', required: true },
                ok: { type: 'boolean', required: true },
                issueCount: { type: 'integer', required: true },
                issues: {
                  type: 'array',
                  required: true,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      code: { type: 'string', required: true },
                      field: { type: 'string', required: true },
                      message: { type: 'string', required: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `legal hold check: ${value.checked} checked, ${value.failed} failed${value.failed > 0 ? ` (first: ${value.results.find((result) => !result.ok)?.issues[0]?.code ?? 'unknown'})` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let results
      if (args?.hold && typeof args.hold === 'object') {
        results = [checkHold(args.hold)]
      } else {
        const { store } = await loadStore(args)
        if (args?.id) {
          const found = store.holds.find((item) => item.id === args.id)
          if (!found) throw new Error(`legal hold not found: ${args.id}`)
          results = [checkHold(found)]
        } else {
          results = store.holds.map((hold) => checkHold(hold))
        }
      }
      const failed = results.filter((result) => !result.ok).length
      return { ok: failed === 0, checked: results.length, failed, results }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.id ? `Check legal hold ${args.id}` : 'Check legal holds',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'hold_release',
    description:
      'Release a stored legal hold with a release time and optional note. Releasing an already released hold is idempotent.',
    parameters: {
      id: { type: 'string', required: true, description: 'Stored hold id to release.' },
      releasedAt: { type: 'string', description: 'ISO-8601 release time; defaults to now.' },
      notes: { type: 'string', description: 'Release note appended to the hold notes.' },
      path: { type: 'string', description: 'Hold store JSON path; defaults to .dsh-legal-hold/holds.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          hold: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              matter: { type: 'string', required: true },
              custodians: { type: 'array', required: true, items: { type: 'string' } },
              sources: { type: 'array', required: true, items: { type: 'string' } },
              startedAt: { type: 'string', required: true },
              releasedAt: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
              status: { type: 'string', required: true, enum: ['active', 'released'] },
              notes: { type: 'string', required: true },
            },
          },
          total: { type: 'integer', required: true },
          alreadyReleased: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `legal hold ${value.hold.id} ${value.alreadyReleased ? 'was already released' : 'released'} at ${value.hold.releasedAt || 'unknown'}`,
      }],
    },
    async execute(args) {
      const { file, store } = await loadStore(args)
      const found = store.holds.find((item) => item.id === args.id)
      if (!found) throw new Error(`legal hold not found: ${args.id}`)
      const alreadyReleased = found.status === 'released'
      const updated = releaseHold(found, { releasedAt: args?.releasedAt, notes: args?.notes })
      store.holds = store.holds.map((item) => (item.id === updated.id ? updated : item))
      await writeJson(file, store)
      return { hold: updated, total: store.holds.length, alreadyReleased }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Release legal hold ${args.id}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
