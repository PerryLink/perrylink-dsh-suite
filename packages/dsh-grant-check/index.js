import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { checkGrant, normalizeChecklist } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-grant-check'
export const inject = ['tools']

const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url))
const BUILT_IN_CHECKLIST = path.join(PACKAGE_DIR, 'checklists', 'nsfc.json')

async function inputText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) return fs.readFile(resolveMaybe(process.cwd(), args.textPath), 'utf8')
  return ''
}

async function inputData(args) {
  if (args?.data && typeof args.data === 'object' && !Array.isArray(args.data)) return args.data
  if (args?.dataPath) return readJson(resolveMaybe(process.cwd(), args.dataPath), null)
  return undefined
}

async function loadChecklist(args) {
  const file = args?.checklistPath
    ? resolveMaybe(process.cwd(), args.checklistPath)
    : BUILT_IN_CHECKLIST
  const checklist = normalizeChecklist(await readJson(file, null))
  if (checklist.rules.length === 0) throw new Error(`checklist not found or empty: ${file}`)
  return checklist
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'grant_check',
    description:
      'Check a grant application against a declarative checklist. Built-in checklist: nsfc (8 items: rationale, research content, research basis, budget, ethics, timeline, references, signatures).',
    parameters: {
      text: { type: 'string', description: 'Inline application text to check.' },
      textPath: { type: 'string', description: 'Path to a UTF-8 application file; ignored when text is set.' },
      data: { type: 'object', additionalProperties: true, description: 'Structured budget data, e.g. { budget: { items: [{ amount: 1 }], total: 1 } }.' },
      dataPath: { type: 'string', description: 'Path to a JSON data object; ignored when data is set.' },
      checklistPath: { type: 'string', description: 'Checklist JSON path; defaults to the built-in checklists/nsfc.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          checklist: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              name: { type: 'string', required: true },
              version: { type: 'string', required: true },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              rules: { type: 'integer', required: true },
              passed: { type: 'integer', required: true },
              failed: { type: 'integer', required: true },
              skipped: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
              score: { type: 'integer', required: true },
            },
          },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                ruleId: { type: 'string', required: true },
                type: { type: 'string', required: true, enum: ['section', 'regex', 'sum'] },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                status: { type: 'string', required: true },
                message: { type: 'string', required: true },
                section: { type: 'string' },
                length: { type: 'integer' },
                minChars: { type: 'integer' },
                line: { type: 'integer' },
                excerpt: { type: 'string' },
                itemsField: { type: 'string' },
                totalField: { type: 'string' },
                invalidIndexes: { type: 'array', items: { type: 'integer' } },
                sum: { type: 'number' },
                total: { type: 'number' },
                difference: { type: 'number' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `grant ${value.checklist.id}: ${value.summary.score}/100 — ${value.summary.passed}/${value.summary.rules} rules passed, ${value.summary.failed} failed, ${value.summary.skipped} skipped, ${value.summary.findings} findings`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const checklist = await loadChecklist(args)
      const result = checkGrant(
        { text: await inputText(args), data: await inputData(args) },
        checklist,
      )
      return {
        checklist: result.checklist,
        summary: result.summary,
        findings: result.findings,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Grant check: ${args.checklistPath ?? 'nsfc'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
