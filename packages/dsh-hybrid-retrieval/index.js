import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  buildIndex,
  explain as explainHit,
  parseDocsText,
  queryIndex,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-hybrid-retrieval'
export const inject = ['tools']

const DEFAULT_INDEX_PATH = '.dsh-hybrid-retrieval/index.json'
const DEFAULT_DOCS_PATH = '.dsh-hybrid-retrieval/docs.json'

function indexPath(args) {
  return resolveMaybe(process.cwd(), args?.indexPath ?? DEFAULT_INDEX_PATH)
}

function docsFile(args) {
  return resolveMaybe(process.cwd(), args?.docsPath ?? DEFAULT_DOCS_PATH)
}

async function loadDocs(args) {
  if (Array.isArray(args?.docs)) return args.docs
  const file = docsFile(args)
  try {
    return parseDocsText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`docs file not found: ${file}`)
    throw error
  }
}

async function loadIndex(args) {
  if (args?.docsPath || Array.isArray(args?.docs)) return buildIndex(await loadDocs(args))
  const file = indexPath(args)
  const index = await readJson(file, null)
  if (!index) throw new Error(`index not found: ${file}; run retrieval_index first or pass docsPath`)
  return index
}

function resultItem(hit, withExplanation) {
  const item = {
    id: hit.id,
    title: hit.title,
    tags: hit.tags,
    score: hit.score,
    snippet: hit.snippet,
    matchedTerms: hit.matchedTerms,
  }
  if (withExplanation) item.explanation = explainHit(hit)
  return item
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'retrieval_index',
    description:
      'Build and persist a BM25-ish keyword index from documents ({ id, title, text, tags }). Returns the index path and document, term, and skip counts.',
    parameters: {
      docsPath: { type: 'string', description: 'Docs JSON/JSONL path; defaults to .dsh-hybrid-retrieval/docs.json.' },
      docs: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline documents; overrides docsPath.' },
      indexPath: { type: 'string', description: 'Index output path; defaults to .dsh-hybrid-retrieval/index.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          indexPath: { type: 'string', required: true },
          docs: { type: 'integer', required: true },
          terms: { type: 'integer', required: true },
          avgLength: { type: 'number', required: true },
          skipped: { type: 'integer', required: true },
          duplicates: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `retrieval index: ${value.docs} docs, ${value.terms} terms, avg length ${value.avgLength}${value.skipped ? `, ${value.skipped} skipped` : ''} -> ${value.indexPath}`,
      }],
    },
    async execute(args) {
      const index = buildIndex(await loadDocs(args))
      const file = indexPath(args)
      await writeJson(file, index)
      return {
        indexPath: file,
        docs: index.docCount,
        terms: index.totalTerms,
        avgLength: index.avgLength,
        skipped: index.skipped,
        duplicates: index.duplicates,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.docsPath ? `Index docs: ${args.docsPath}` : 'Build retrieval index',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'retrieval_query',
    description:
      'Query a persisted retrieval index, or build one in memory from docsPath. Ranks by BM25-ish keyword score, filters by tags, and can include a per-result explanation.',
    parameters: {
      query: { type: 'string', required: true, description: 'Keyword query; CJK text is matched with unigrams and bigrams.' },
      indexPath: { type: 'string', description: 'Index JSON path; defaults to .dsh-hybrid-retrieval/index.json.' },
      docsPath: { type: 'string', description: 'Docs path to index in memory; overrides indexPath.' },
      filters: {
        type: 'object',
        additionalProperties: true,
        description: 'Optional filters: { tags: string | string[], tagMode: "any" | "all" }.',
      },
      limit: { type: 'integer', description: 'Maximum results; defaults to 10, capped at 100.' },
      explain: { type: 'boolean', description: 'When true, add a text explanation to each result.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          query: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          limit: { type: 'integer', required: true },
          results: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                title: { type: 'string', required: true },
                tags: { type: 'array', required: true, items: { type: 'string' } },
                score: { type: 'number', required: true },
                snippet: { type: 'string', required: true },
                matchedTerms: {
                  type: 'array',
                  required: true,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      term: { type: 'string', required: true },
                      tf: { type: 'number', required: true },
                      idf: { type: 'number', required: true },
                      score: { type: 'number', required: true },
                    },
                  },
                },
                explanation: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `retrieval query "${value.query}": ${value.total} match(es), showing ${value.results.length}${value.results[0] ? `; top: ${value.results[0].id} (${value.results[0].score})` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const result = queryIndex(await loadIndex(args), {
        query: args?.query,
        filters: args?.filters,
        limit: args?.limit,
      })
      return {
        query: result.query,
        total: result.total,
        limit: result.limit,
        results: result.results.map((hit) => resultItem(hit, args?.explain === true)),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Retrieve: ${args?.query ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
