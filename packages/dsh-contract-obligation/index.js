import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  extractObligations,
  ledgerAdd,
  ledgerDue,
  normalizeLedger,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-contract-obligation'
export const inject = ['tools']

const DEFAULT_LEDGER_PATH = '.dsh-contract/ledger.json'

function ledgerFile(args) {
  return resolveMaybe(process.cwd(), args?.ledgerPath ?? DEFAULT_LEDGER_PATH)
}

async function inputText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) return fs.readFile(resolveMaybe(process.cwd(), args.textPath), 'utf8')
  return ''
}

async function loadLedger(args) {
  return normalizeLedger(await readJson(ledgerFile(args), null))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'obligation_extract',
    description:
      'Extract contract obligation clauses that contain 应/须/负责, shall/must, a relative deadline (within N days, N日内), or a date. Returns each clause with the responsible party, deadline, and line…',
    parameters: {
      text: { type: 'string', description: 'Inline contract text to scan.' },
      textPath: { type: 'string', description: 'Path to a UTF-8 contract file; ignored when text is set.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          withDeadline: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                party: { type: 'string', required: true },
                obligation: { type: 'string', required: true },
                deadline: { type: 'string', required: true },
                clause: { type: 'string', required: true },
                line: { type: 'integer', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `obligations: ${value.total} extracted (${value.withDeadline} with a deadline)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const items = extractObligations(await inputText(args))
      return {
        total: items.length,
        withDeadline: items.filter((item) => item.deadline).length,
        items,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args.textPath ? `Extract obligations: ${args.textPath}` : 'Extract contract obligations',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'obligation_ledger',
    description:
      'Maintain a JSON obligation ledger. action=add appends extracted or supplied obligations (deduplicated, with due dates); action=list returns all items; action=due returns open items due within N…',
    parameters: {
      ledgerPath: { type: 'string', description: 'Ledger JSON path; defaults to .dsh-contract/ledger.json.' },
      action: { type: 'string', required: true, enum: ['add', 'list', 'due'], description: 'add, list, or due.' },
      text: { type: 'string', description: 'Contract text for action=add; obligations are extracted first.' },
      textPath: { type: 'string', description: 'Contract file for action=add; ignored when text is set.' },
      items: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Pre-extracted obligation objects for action=add (party, obligation, deadline, clause, line).',
      },
      now: { type: 'string', description: 'Reference date for action=due; defaults to now.' },
      days: { type: 'integer', description: 'Due window in days for action=due; defaults to 14.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          added: { type: 'integer', required: true },
          skipped: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                party: { type: 'string', required: true },
                obligation: { type: 'string', required: true },
                deadline: { type: 'string', required: true },
                dueAt: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
                clause: { type: 'string', required: true },
                line: { oneOf: [{ type: 'integer' }, { type: 'null' }], required: true },
                status: { type: 'string', required: true, enum: ['open', 'done', 'waived'] },
                addedAt: { type: 'string', required: true },
                daysLeft: { type: 'integer' },
                overdue: { type: 'boolean' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `obligation ledger ${value.action}: ${value.added} added, ${value.skipped} skipped, ${value.items.length} shown; ${value.total} total`,
      }],
    },
    isConcurrencySafe: (args) => args?.action !== 'add',
    async execute(args) {
      const ledger = await loadLedger(args)
      if (args.action === 'add') {
        let source = Array.isArray(args.items) ? args.items : []
        if (source.length === 0) source = extractObligations(await inputText(args))
        if (source.length === 0) {
          throw new Error('obligation_ledger add requires items or non-empty text/textPath')
        }
        const result = ledgerAdd(ledger, source)
        await writeJson(ledgerFile(args), result.ledger)
        return {
          action: 'add',
          total: result.ledger.items.length,
          added: result.added.length,
          skipped: result.skipped,
          items: result.added,
        }
      }
      if (args.action === 'due') {
        const due = ledgerDue(ledger, { now: args.now, days: args.days })
        return {
          action: 'due',
          total: ledger.items.length,
          added: 0,
          skipped: 0,
          items: due,
        }
      }
      return {
        action: 'list',
        total: ledger.items.length,
        added: 0,
        skipped: 0,
        items: ledger.items,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Obligation ledger: ${args.action}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
