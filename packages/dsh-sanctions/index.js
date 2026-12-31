import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  normalizeList,
  parseNamesText,
  screenNames,
  summarizeEntries,
} from './lib/logic.js'

export const name = 'dsh-sanctions'
export const inject = ['tools']

const DEFAULT_LIST_PATH = '.dsh-sanctions/list.json'

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

function listFile(args) {
  const raw = typeof args?.listPath === 'string' && args.listPath.trim()
    ? args.listPath.trim()
    : DEFAULT_LIST_PATH
  return resolveMaybe(raw)
}

async function readJson(file) {
  const text = await fs.readFile(file, 'utf8')
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`list is not valid JSON: ${file}`)
  }
}

async function loadNames(args) {
  if (Array.isArray(args?.names)) return args.names
  if (typeof args?.names === 'string' && args.names.trim()) return parseNamesText(args.names)
  if (args?.namesPath) {
    const file = resolveMaybe(args.namesPath)
    return parseNamesText(await fs.readFile(file, 'utf8'))
  }
  throw new Error('names or namesPath is required')
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'sanctions_screen',
    description:
      'Screen names against a local sanctions-style list. Normalises case, spaces, punctuation, and diacritics, then compares token sets; returns each hit with a 0–100 score, match type, matched…',
    parameters: {
      names: { type: 'array', items: { type: 'string' }, description: 'Names to screen.' },
      namesPath: { type: 'string', description: 'Path to a names JSON array, { names: [...] }, or one-name-per-line file; ignored when names is supplied.' },
      listPath: { type: 'string', description: 'Local list JSON path; defaults to .dsh-sanctions/list.json.' },
      threshold: { type: 'integer', description: 'Minimum score 0–100 for a hit; defaults to 60.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          hits: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                query: { type: 'string', required: true },
                entryId: { type: 'string', required: true },
                entryName: { type: 'string', required: true },
                matchedName: { type: 'string', required: true },
                matchedAlias: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
                matchType: { type: 'string', required: true },
                score: { type: 'integer', required: true },
                band: { type: 'string', required: true },
                list: { type: 'string', required: true },
                country: { type: 'string', required: true },
              },
            },
          },
          unmatched: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              names: { type: 'integer', required: true },
              entries: { type: 'integer', required: true },
              hits: { type: 'integer', required: true },
              matchedNames: { type: 'integer', required: true },
              unmatched: { type: 'integer', required: true },
              exact: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              threshold: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `sanctions screen: ${value.hits.length} hit(s) for ${value.summary.names} name(s) against ${value.summary.entries} entries (${value.summary.high} high, ${value.summary.medium} medium, ${value.summary.low} low)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = listFile(args)
      let raw
      try {
        raw = await readJson(file)
      } catch (error) {
        if (error && error.code === 'ENOENT') {
          throw new Error(`sanctions list not found: ${file} — create { "entries": [...] } or pass listPath`)
        }
        throw error
      }
      const list = normalizeList(raw)
      const names = await loadNames(args)
      return screenNames(names, list.entries, { threshold: args?.threshold })
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Screen ${Array.isArray(args?.names) ? args.names.length : 'names'} against sanctions list`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'sanctions_list',
    description:
      'Summarize a local sanctions-style list: total entries, aliases, lists, countries, malformed entries, and a bounded entry sample. Reads only the local JSON file.',
    parameters: {
      listPath: { type: 'string', description: 'Local list JSON path; defaults to .dsh-sanctions/list.json.' },
      limit: { type: 'integer', description: 'Maximum entries to return; defaults to 50, max 500.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string', required: true },
          exists: { type: 'boolean', required: true },
          total: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          aliases: { type: 'integer', required: true },
          lists: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                list: { type: 'string', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          countries: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                country: { type: 'string', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          entries: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                aliases: { type: 'array', required: true, items: { type: 'string' } },
                country: { type: 'string', required: true },
                list: { type: 'string', required: true },
              },
            },
          },
          truncated: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.exists
          ? `sanctions list: ${value.total} entries, ${value.aliases} aliases, ${value.lists.length} list(s), ${value.malformed} malformed — ${value.path}`
          : `sanctions list not found: ${value.path}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = listFile(args)
      let exists = true
      let raw = { entries: [] }
      try {
        raw = await readJson(file)
      } catch (error) {
        if (error && error.code === 'ENOENT') exists = false
        else throw error
      }
      const list = normalizeList(raw)
      const aggregate = summarizeEntries(list.entries)
      const rawLimit = Number(args?.limit ?? 50)
      const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(500, Math.trunc(rawLimit))) : 50
      return {
        path: file,
        exists,
        total: aggregate.total,
        malformed: list.malformed,
        aliases: aggregate.aliases,
        lists: aggregate.lists,
        countries: aggregate.countries,
        entries: list.entries.slice(0, limit),
        truncated: list.entries.length > limit,
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Inspect sanctions list', kind: 'other' }),
  }))
}
