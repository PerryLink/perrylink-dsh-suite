import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  buildIndex,
  queryIndex,
  summarizeIndex,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-workspace-index'
export const inject = ['tools']

const DEFAULT_INDEX = '.dsh-workspace-index/index.json'

function indexFile(args) {
  const raw = typeof args?.indexPath === 'string' && args.indexPath.trim()
    ? args.indexPath.trim()
    : DEFAULT_INDEX
  return resolveMaybe(process.cwd(), raw)
}

async function loadFiles(args) {
  if (Array.isArray(args?.files)) return args.files
  if (!args?.filesPath) throw new Error('files or filesPath is required')
  const file = resolveMaybe(process.cwd(), args.filesPath)
  const value = await readJson(file, null)
  const files = Array.isArray(value) ? value : value?.files
  if (!Array.isArray(files)) {
    throw new Error(`files file must be an array or { files: [] }: ${file}`)
  }
  return files
}

async function loadIndex(args) {
  if (args?.index && typeof args.index === 'object') {
    return { index: args.index, indexPath: '' }
  }
  const file = indexFile(args)
  const value = await readJson(file, null)
  if (!value || typeof value !== 'object') {
    throw new Error(`index not found or invalid: ${file}; run index_build first`)
  }
  return { index: value, indexPath: file }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'index_build',
    description:
      'Build a workspace text index from a caller-supplied file array and write it to a JSON file. Returns the file count, total size, extension summary, and Markdown overview.',
    parameters: {
      root: { type: 'string', required: true, description: 'Workspace root used to relativize file paths.' },
      files: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline files: [{ path, size?, tags?, text? }].',
      },
      filesPath: { type: 'string', description: 'Path to a JSON array or { files: [] }; ignored when files is set.' },
      indexPath: { type: 'string', description: 'Index JSON output path; defaults to .dsh-workspace-index/index.json.' },
      builtAt: { type: 'string', description: 'ISO-8601 build time; defaults to now.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          root: { type: 'string', required: true },
          builtAt: { type: 'string', required: true },
          fileCount: { type: 'integer', required: true },
          totalBytes: { type: 'integer', required: true },
          tagCount: { type: 'integer', required: true },
          indexPath: { type: 'string', required: true },
          markdown: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `workspace index: ${value.fileCount} files, ${value.totalBytes} bytes -> ${value.indexPath}`,
      }],
    },
    async execute(args) {
      const files = await loadFiles(args)
      const index = buildIndex(args.root, files, { builtAt: args?.builtAt })
      const outputPath = indexFile(args)
      await writeJson(outputPath, index)
      const tags = new Set(index.files.flatMap((file) => file.tags))
      return {
        root: String(args.root),
        builtAt: index.builtAt,
        fileCount: index.files.length,
        totalBytes: index.files.reduce((sum, file) => sum + file.size, 0),
        tagCount: tags.size,
        indexPath: outputPath,
        markdown: summarizeIndex(index),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Build workspace index: ${args.root}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'index_query',
    description:
      'Query a saved or inline workspace index by text, tag, and extension. Returns ranked matches with a short excerpt and the total before the limit.',
    parameters: {
      index: { type: 'object', additionalProperties: true, description: 'Inline index object; overrides indexPath.' },
      indexPath: { type: 'string', description: 'Index JSON path; defaults to .dsh-workspace-index/index.json.' },
      query: {
        type: 'object',
        required: true,
        additionalProperties: true,
        description: 'Query: { text?, tag?, ext?, limit? }. All filters are ANDed.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          returned: { type: 'integer', required: true },
          indexPath: { type: 'string', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                path: { type: 'string', required: true },
                size: { type: 'integer', required: true },
                tags: { type: 'array', required: true, items: { type: 'string' } },
                score: { type: 'integer', required: true },
                excerpt: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `index query: ${value.returned} of ${value.total} match(es)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadIndex(args)
      const result = queryIndex(loaded.index, args.query ?? {})
      return {
        total: result.total,
        returned: result.returned,
        indexPath: loaded.indexPath,
        items: result.items,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Query workspace index: ${args.query?.text ?? args.query?.tag ?? args.query?.ext ?? 'all'}`,
      kind: 'search',
      rawInput: args,
    }),
  }))
}
