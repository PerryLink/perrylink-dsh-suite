import { defineTool } from '@deepseek-ai/dsh-tools'
import { mergeEntities, resolveEntities } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-entity'
export const inject = ['tools']

const DEFAULT_RECORDS_PATH = '.dsh-entity/records.json'

async function loadRecords(args) {
  if (args?.records !== undefined) {
    return { records: Array.isArray(args.records) ? args.records : [], source: 'inline', missing: false }
  }
  const file = resolveMaybe(process.cwd(), args?.recordsPath ?? DEFAULT_RECORDS_PATH)
  const document = await readJson(file, null)
  if (document === null) return { records: [], source: file, missing: true }
  const records = Array.isArray(document)
    ? document
    : Array.isArray(document.records) ? document.records : []
  return { records, source: file, missing: false }
}

const CLUSTERS_SCHEMA = {
  type: 'array',
  required: true,
  items: {
    oneOf: [
      { type: 'object', additionalProperties: true },
      { type: 'array', items: { type: 'string' } },
    ],
  },
}

const RECORD_SOURCE_PARAMETERS = {
  recordsPath: { type: 'string', description: 'Records JSON path; defaults to .dsh-entity/records.json.' },
  records: {
    type: 'array',
    items: { type: 'object', additionalProperties: true },
    description: 'Inline records; overrides recordsPath.',
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'entity_resolve',
    description:
      'Normalize records and cluster likely duplicates using token/Jaccard similarity plus exact email, phone, and name signals. Returns clusters, matched links, and a summary.',
    parameters: {
      ...RECORD_SOURCE_PARAMETERS,
      threshold: { type: 'number', description: 'Match threshold from 0 to 1; defaults to 0.7.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          clusters: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                canonicalId: { type: 'string', required: true },
                members: { type: 'array', required: true, items: { type: 'string' } },
                size: { type: 'integer', required: true },
                confidence: { type: 'number', required: true },
                reasons: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          links: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                a: { type: 'string', required: true },
                b: { type: 'string', required: true },
                score: { type: 'number', required: true },
                reasons: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              records: { type: 'integer', required: true },
              usable: { type: 'integer', required: true },
              skipped: { type: 'integer', required: true },
              duplicates: { type: 'integer', required: true },
              clusters: { type: 'integer', required: true },
              matchedLinks: { type: 'integer', required: true },
              singletons: { type: 'integer', required: true },
              comparedPairs: { type: 'integer', required: true },
              threshold: { type: 'number', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `entity resolve: ${value.summary.clusters} cluster(s) from ${value.summary.usable} record(s), ${value.summary.matchedLinks} matched link(s), ${value.summary.singletons} singleton(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadRecords(args)
      const result = resolveEntities(loaded.records, { threshold: args?.threshold })
      return { source: loaded.source, ...result }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Resolve entities: ${args.recordsPath ?? 'inline records'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'entity_merge',
    description:
      'Merge each entity cluster into one canonical record with merged field values, record ids, and per-field aliases. Returns unmatched ids and a summary.',
    parameters: {
      clusters: { ...CLUSTERS_SCHEMA, description: 'Clusters from entity_resolve, as {members} objects or id arrays.' },
      ...RECORD_SOURCE_PARAMETERS,
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          entities: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                email: { type: 'string', required: true },
                phone: { type: 'string', required: true },
                org: { type: 'string', required: true },
                recordIds: { type: 'array', required: true, items: { type: 'string' } },
                aliases: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    name: { type: 'array', required: true, items: { type: 'string' } },
                    email: { type: 'array', required: true, items: { type: 'string' } },
                    phone: { type: 'array', required: true, items: { type: 'string' } },
                    org: { type: 'array', required: true, items: { type: 'string' } },
                  },
                },
              },
            },
          },
          unmatched: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              clusters: { type: 'integer', required: true },
              entities: { type: 'integer', required: true },
              unmatched: { type: 'integer', required: true },
              invalidClusters: { type: 'integer', required: true },
              skippedMembers: { type: 'integer', required: true },
              skippedRecords: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `entity merge: ${value.summary.entities} canonical entity(ies), ${value.summary.unmatched} unmatched, ${value.summary.invalidClusters} invalid cluster(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadRecords(args)
      if (loaded.missing) throw new Error(`records not found: ${loaded.source}`)
      const result = mergeEntities(loaded.records, args?.clusters)
      return { source: loaded.source, ...result }
    },
    presentCall: () => ({ card: 'generic', title: 'Merge entity clusters', kind: 'other' }),
  }))
}
