import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { addEntry, exportMarkdown, queryEntries } from './lib/logic.js'
import { appendJsonl, readJsonl, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-lab-notebook'
export const inject = ['tools']

const DEFAULT_NOTEBOOK_PATH = '.dsh-lab/notebook.jsonl'
const DEFAULT_EXPORT_PATH = '.dsh-lab/notebook.md'

function notebookFile(args) {
  return resolveMaybe(process.cwd(), args?.path ?? DEFAULT_NOTEBOOK_PATH)
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'lab_add',
    description:
      'Append one lab notebook entry with a generated id and ISO timestamp. Tags and attachments are normalized and de-duplicated; the title is required.',
    parameters: {
      title: { type: 'string', required: true, description: 'Short entry title.' },
      body: { type: 'string', description: 'Entry body; Markdown is allowed.' },
      tags: { type: 'array', items: { type: 'string' }, description: 'Tags for filtering.' },
      attachments: { type: 'array', items: { type: 'string' }, description: 'Attachment paths or references.' },
      ts: { type: 'string', description: 'ISO timestamp; defaults to now.' },
      id: { type: 'string', description: 'Explicit id; defaults to a content-derived id.' },
      path: { type: 'string', description: 'Notebook JSONL path; defaults to .dsh-lab/notebook.jsonl.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          entry: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              ts: { type: 'string', required: true },
              title: { type: 'string', required: true },
              body: { type: 'string', required: true },
              tags: { type: 'array', required: true, items: { type: 'string' } },
              attachments: { type: 'array', required: true, items: { type: 'string' } },
            },
          },
          total: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `lab entry ${value.entry.id}: "${value.entry.title}" (${value.total} entries)`,
      }],
    },
    async execute(args) {
      const file = notebookFile(args)
      const entries = await readJsonl(file)
      const next = addEntry(entries, {
        id: args?.id,
        ts: args?.ts,
        title: args?.title,
        body: args?.body,
        tags: args?.tags,
        attachments: args?.attachments,
      }, new Date().toISOString())
      if (next.length === entries.length) throw new Error('lab_add requires a non-empty title')
      const entry = next[next.length - 1]
      await appendJsonl(file, entry)
      return {
        entry,
        total: next.filter((item) => item && item.malformed !== true).length,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Add lab entry: ${args?.title ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'lab_query',
    description:
      'Query notebook entries by tag, free text, and an inclusive ISO date range. Returns the newest matching entries up to a limit.',
    parameters: {
      tag: { type: 'string', description: 'Exact tag match, case-insensitive.' },
      text: { type: 'string', description: 'Case-insensitive substring of title, body, tags, or attachments.' },
      from: { type: 'string', description: 'Inclusive ISO start timestamp.' },
      to: { type: 'string', description: 'Inclusive ISO end timestamp.' },
      limit: { type: 'integer', description: 'Maximum entries returned; defaults to 20.' },
      path: { type: 'string', description: 'Notebook JSONL path; defaults to .dsh-lab/notebook.jsonl.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                ts: { type: 'string', required: true },
                title: { type: 'string', required: true },
                body: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                attachments: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `lab query: ${value.total} match${value.total === 1 ? '' : 'es'}, showing ${value.items.length}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const entries = await readJsonl(notebookFile(args))
      const matched = queryEntries(entries, {
        tag: args?.tag,
        text: args?.text,
        from: args?.from,
        to: args?.to,
      })
      const limit = Math.max(1, Math.min(200, Number(args?.limit) || 20))
      return { total: matched.length, items: matched.slice(-limit) }
    },
    presentCall: () => ({ card: 'generic', title: 'Query lab notebook', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'lab_export',
    description:
      'Export the whole notebook as a chronological Markdown file and return its path, size, and content.',
    parameters: {
      outPath: { type: 'string', description: 'Markdown output path; defaults to .dsh-lab/notebook.md.' },
      path: { type: 'string', description: 'Notebook JSONL path; defaults to .dsh-lab/notebook.jsonl.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          outPath: { type: 'string', required: true },
          entries: { type: 'integer', required: true },
          bytes: { type: 'integer', required: true },
          markdown: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `lab export: ${value.entries} entries, ${value.bytes} bytes → ${value.outPath}`,
      }],
    },
    async execute(args) {
      const file = notebookFile(args)
      const outFile = resolveMaybe(process.cwd(), args?.outPath ?? DEFAULT_EXPORT_PATH)
      const entries = await readJsonl(file)
      const valid = queryEntries(entries, {})
      const markdown = exportMarkdown(valid)
      await fs.mkdir(path.dirname(outFile), { recursive: true })
      await fs.writeFile(outFile, markdown, 'utf8')
      return {
        outPath: outFile,
        entries: valid.length,
        bytes: Buffer.byteLength(markdown, 'utf8'),
        markdown,
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Export lab notebook', kind: 'other' }),
  }))
}
