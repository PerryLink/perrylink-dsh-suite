import { defineTool } from '@deepseek-ai/dsh-tools'
import { buildGraph, citationGaps } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-citation-graph'
export const inject = ['tools']

const DEFAULT_REFS_PATH = '.dsh-citation-graph/refs.json'

async function loadRefs(args) {
  if (args?.refs !== undefined) {
    return { refs: Array.isArray(args.refs) ? args.refs : [], source: 'inline' }
  }
  const file = resolveMaybe(process.cwd(), args?.refsPath ?? DEFAULT_REFS_PATH)
  const document = await readJson(file, null)
  if (document === null) return { refs: [], source: file }
  const refs = Array.isArray(document)
    ? document
    : Array.isArray(document.refs) ? document.refs : []
  return { refs, source: file }
}

const REF_PARAMETERS = {
  refsPath: { type: 'string', description: 'Reference list JSON path; defaults to .dsh-citation-graph/refs.json.' },
  refs: {
    type: 'array',
    items: { type: 'object', additionalProperties: true },
    description: 'Inline reference list; overrides refsPath.',
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'citation_graph',
    description:
      'Build a directed citation network from reference ids. Returns nodes, edges, in/out degree maps, undirected components, missing ids, and summary counts.',
    parameters: REF_PARAMETERS,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          nodes: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                title: { type: 'string', required: true },
                year: { oneOf: [{ type: 'integer' }, { type: 'null' }], description: 'Publication year, or null when absent/invalid.' },
                inDegree: { type: 'integer', required: true },
                outDegree: { type: 'integer', required: true },
              },
            },
          },
          edges: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                from: { type: 'string', required: true },
                to: { type: 'string', required: true },
                external: { type: 'boolean', required: true },
                self: { type: 'boolean', required: true },
              },
            },
          },
          inDegree: { type: 'object', required: true, additionalProperties: true },
          outDegree: { type: 'object', required: true, additionalProperties: true },
          components: {
            type: 'array',
            required: true,
            items: { type: 'array', items: { type: 'string' } },
          },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              nodes: { type: 'integer', required: true },
              edges: { type: 'integer', required: true },
              knownEdges: { type: 'integer', required: true },
              externalEdges: { type: 'integer', required: true },
              selfReferences: { type: 'integer', required: true },
              components: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              isolated: { type: 'integer', required: true },
              skipped: { type: 'integer', required: true },
              duplicates: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `citation graph: ${value.summary.nodes} nodes, ${value.summary.edges} edges (${value.summary.externalEdges} external), ${value.summary.components} component(s), ${value.summary.missing} missing id(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadRefs(args)
      return { source: loaded.source, ...buildGraph(loaded.refs) }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Build citation graph: ${args.refsPath ?? 'inline refs'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'citation_gaps',
    description:
      'Check a reference list for related-work gaps: required ids that are absent, dangling citations, isolated works, undated works, and year gaps.',
    parameters: {
      ...REF_PARAMETERS,
      required: {
        type: 'array',
        items: { type: 'string' },
        description: 'Ids that must appear in the reference list.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          dangling: { type: 'array', required: true, items: { type: 'string' } },
          isolated: { type: 'array', required: true, items: { type: 'string' } },
          undated: { type: 'array', required: true, items: { type: 'string' } },
          yearGaps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                from: { type: 'integer', required: true },
                to: { type: 'integer', required: true },
                span: { type: 'integer', required: true },
              },
            },
          },
          years: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              min: { type: 'integer', required: true },
              max: { type: 'integer', required: true },
              count: { type: 'integer', required: true },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              required: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              dangling: { type: 'integer', required: true },
              isolated: { type: 'integer', required: true },
              undated: { type: 'integer', required: true },
              yearGaps: { type: 'integer', required: true },
              nodes: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `citation gaps: ${value.summary.missing} missing required, ${value.summary.dangling} dangling, ${value.summary.isolated} isolated, ${value.summary.undated} undated, ${value.summary.yearGaps} year gap(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadRefs(args)
      return {
        source: loaded.source,
        ...citationGaps(loaded.refs, { required: args?.required }),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Check citation gaps', kind: 'other' }),
  }))
}
