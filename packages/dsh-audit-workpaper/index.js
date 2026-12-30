import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { checkWorkpaper, createWorkpaper, exportWorkpaper } from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-audit-workpaper'
export const inject = ['tools']

const DEFAULT_STATE_PATH = '.dsh-audit-wp/workpapers.json'
const DEFAULT_EXPORT_DIR = '.dsh-audit-wp/exports'

function stateFile(args) {
  return resolveMaybe(process.cwd(), args?.path ?? DEFAULT_STATE_PATH)
}

async function readWorkpapers(file) {
  const raw = await readJson(file, null)
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.workpapers) ? raw.workpapers : []
  return list.filter((item) => item && typeof item === 'object' && !Array.isArray(item))
}

async function writeWorkpapers(file, workpapers) {
  await writeJson(file, { version: 1, workpapers })
}

function safeName(value) {
  return String(value).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'workpaper'
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'workpaper_create',
    description:
      'Create or replace an audit workpaper with accounts, samples, evidence, and conclusions. An id and creation timestamp are generated when absent.',
    parameters: {
      period: { type: 'string', required: true, description: 'Audit period, such as 2025 or 2025-Q4.' },
      id: { type: 'string', description: 'Workpaper id; defaults to a period/time-derived id.' },
      accounts: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Accounts: code, name, amount, material.' },
      samples: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Samples: id, account, amount, evidenceIds, note.' },
      evidence: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Evidence: id, type, ref, date.' },
      conclusions: {
        type: 'array',
        items: {
          oneOf: [
            { type: 'string' },
            { type: 'object', additionalProperties: true },
          ],
        },
        description: 'Conclusion strings, or objects with account and text.',
      },
      materiality: { type: 'number', description: 'Materiality threshold; used for coverage when no account is flagged material.' },
      overwrite: { type: 'boolean', description: 'Replace a workpaper with the same id; defaults to false.' },
      path: { type: 'string', description: 'Workpaper store path; defaults to .dsh-audit-wp/workpapers.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          workpaper: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              period: { type: 'string', required: true },
              accounts: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    code: { type: 'string', required: true },
                    name: { type: 'string', required: true },
                    amount: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                    material: { type: 'boolean', required: true },
                  },
                },
              },
              samples: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string', required: true },
                    account: { type: 'string', required: true },
                    amount: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                    evidenceIds: { type: 'array', required: true, items: { type: 'string' } },
                    note: { type: 'string', required: true },
                  },
                },
              },
              evidence: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string', required: true },
                    type: { type: 'string', required: true },
                    ref: { type: 'string', required: true },
                    date: { type: 'string', required: true },
                  },
                },
              },
              conclusions: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    account: { type: 'string', required: true },
                    text: { type: 'string', required: true },
                  },
                },
              },
              materiality: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
              createdAt: { type: 'string', required: true },
            },
          },
          total: { type: 'integer', required: true },
          replaced: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `workpaper ${value.workpaper.id} (${value.workpaper.period}): ${value.workpaper.accounts.length} accounts, ${value.workpaper.samples.length} samples${value.replaced ? ', replaced' : ''}`,
      }],
    },
    async execute(args) {
      const file = stateFile(args)
      const workpaper = createWorkpaper(args, new Date().toISOString())
      if (!workpaper.period) throw new Error('period is required')
      const workpapers = await readWorkpapers(file)
      const index = workpapers.findIndex((item) => item.id === workpaper.id)
      const replaced = index >= 0
      if (replaced && args?.overwrite !== true) {
        throw new Error(`workpaper already exists: ${workpaper.id} (set overwrite to true)`)
      }
      const next = workpapers.slice()
      if (replaced) next[index] = workpaper
      else next.push(workpaper)
      await writeWorkpapers(file, next)
      return { workpaper, total: next.length, replaced }
    },
    presentCall: (args) => ({ card: 'generic', title: `Create workpaper: ${args?.period ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'workpaper_check',
    description:
      'Check a stored workpaper for completeness, broken cross-references, duplicate ids, and sample coverage. Returns issues with severity and a coverage summary.',
    parameters: {
      id: { type: 'string', required: true, description: 'Workpaper id to check.' },
      path: { type: 'string', description: 'Workpaper store path; defaults to .dsh-audit-wp/workpapers.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          ok: { type: 'boolean', required: true },
          issues: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                severity: { type: 'string', required: true, enum: ['error', 'warning'] },
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                ref: { type: 'string' },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              errors: { type: 'integer', required: true },
              warnings: { type: 'integer', required: true },
              accounts: { type: 'integer', required: true },
              samples: { type: 'integer', required: true },
              evidence: { type: 'integer', required: true },
              conclusions: { type: 'integer', required: true },
              auditedAccounts: { type: 'integer', required: true },
              coveredAccounts: { type: 'integer', required: true },
              coverageRatio: { type: 'number', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `workpaper ${value.id}: ${value.ok ? 'OK' : 'ISSUES'} — ${value.summary.errors} errors, ${value.summary.warnings} warnings, coverage ${value.summary.coveredAccounts}/${value.summary.accounts}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const workpapers = await readWorkpapers(stateFile(args))
      const workpaper = workpapers.find((item) => item.id === args?.id)
      if (!workpaper) {
        const ids = workpapers.map((item) => item.id).filter(Boolean)
        throw new Error(`workpaper not found: ${args?.id}${ids.length ? ` (available: ${ids.join(', ')})` : ''}`)
      }
      const result = checkWorkpaper(workpaper)
      return { id: workpaper.id, ok: result.ok, issues: result.issues, summary: result.summary }
    },
    presentCall: (args) => ({ card: 'generic', title: `Check workpaper: ${args?.id ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'workpaper_export',
    description:
      'Export a workpaper as Markdown (all sections) or CSV (account coverage table), write it to disk, and return the content.',
    parameters: {
      id: { type: 'string', required: true, description: 'Workpaper id to export.' },
      format: { type: 'string', enum: ['markdown', 'csv'], description: 'markdown (default) or csv.' },
      outPath: { type: 'string', description: 'Output path; defaults to .dsh-audit-wp/exports/<id>.md or .csv.' },
      path: { type: 'string', description: 'Workpaper store path; defaults to .dsh-audit-wp/workpapers.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          format: { type: 'string', required: true },
          outPath: { type: 'string', required: true },
          bytes: { type: 'integer', required: true },
          content: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `workpaper ${value.id} exported as ${value.format}: ${value.bytes} bytes → ${value.outPath}`,
      }],
    },
    async execute(args) {
      const workpapers = await readWorkpapers(stateFile(args))
      const workpaper = workpapers.find((item) => item.id === args?.id)
      if (!workpaper) throw new Error(`workpaper not found: ${args?.id}`)
      const format = args?.format === 'csv' ? 'csv' : 'markdown'
      const extension = format === 'csv' ? 'csv' : 'md'
      const outFile = args?.outPath
        ? resolveMaybe(process.cwd(), args.outPath)
        : resolveMaybe(process.cwd(), `${DEFAULT_EXPORT_DIR}/${safeName(workpaper.id)}.${extension}`)
      const content = exportWorkpaper(workpaper, format)
      await fs.mkdir(path.dirname(outFile), { recursive: true })
      await fs.writeFile(outFile, content, 'utf8')
      return {
        id: workpaper.id,
        format,
        outPath: outFile,
        bytes: Buffer.byteLength(content, 'utf8'),
        content,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Export workpaper: ${args?.id ?? ''}`, kind: 'other', rawInput: args }),
  }))
}
