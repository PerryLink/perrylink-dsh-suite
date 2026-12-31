import { defineTool } from '@deepseek-ai/dsh-tools'
import { reconcile, toCsv } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-tax-reconcile'
export const inject = ['tools']

const DEFAULT_INVOICES_PATH = '.dsh-tax/invoices.json'
const DEFAULT_FILINGS_PATH = '.dsh-tax/filings.json'
const DEFAULT_LEDGER_PATH = '.dsh-tax/ledger.json'

async function loadRecords(args, inlineKey, pathKey, defaultPath, rootKey) {
  const inline = args?.[inlineKey]
  if (Array.isArray(inline)) return inline
  const file = resolveMaybe(process.cwd(), args?.[pathKey] ?? defaultPath)
  const data = await readJson(file, null)
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') {
    if (Array.isArray(data[rootKey])) return data[rootKey]
    if (Array.isArray(data.records)) return data.records
  }
  return []
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'tax_reconcile',
    description:
      'Reconcile invoices, tax filings, and the ledger by invoice number. Returns matched rows, records missing on each side, amount and tax differences, a summary, and optional CSV.',
    parameters: {
      invoices: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline invoice records `{ no, date, amount, tax }`; overrides invoicesPath.',
      },
      invoicesPath: {
        type: 'string',
        description: 'Invoice JSON path, either an array or an object with an invoices array. Defaults to .dsh-tax/invoices.json.',
      },
      filings: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline filing records `{ no, date, amount, tax }`; overrides filingsPath.',
      },
      filingsPath: {
        type: 'string',
        description: 'Filing JSON path, either an array or an object with a filings array. Defaults to .dsh-tax/filings.json.',
      },
      ledger: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline ledger records `{ no, date, amount, tax }`; overrides ledgerPath.',
      },
      ledgerPath: {
        type: 'string',
        description: 'Ledger JSON path, either an array or an object with a ledger array. Defaults to .dsh-tax/ledger.json.',
      },
      format: {
        type: 'string',
        enum: ['json', 'csv'],
        description: 'json (default) or csv.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          format: { type: 'string', required: true, enum: ['json', 'csv'] },
          matched: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                no: { type: 'string', required: true },
                date: { type: 'string', required: true },
                amount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                tax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
          missingInFiling: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                no: { type: 'string', required: true },
                date: { type: 'string', required: true },
                amount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                tax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
          missingInLedger: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                no: { type: 'string', required: true },
                date: { type: 'string', required: true },
                amount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                tax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
          amountDiffs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                no: { type: 'string', required: true },
                date: { type: 'string', required: true },
                amount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                tax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                deltaFiling: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                deltaLedger: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
          taxDiffs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                no: { type: 'string', required: true },
                date: { type: 'string', required: true },
                amount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                tax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                filingTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerAmount: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                ledgerTax: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                deltaFiling: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
                deltaLedger: { required: true, oneOf: [{ type: 'number' }, { type: 'null' }] },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              invoices: { type: 'integer', required: true },
              filings: { type: 'integer', required: true },
              ledger: { type: 'integer', required: true },
              matched: { type: 'integer', required: true },
              missingInFiling: { type: 'integer', required: true },
              missingInLedger: { type: 'integer', required: true },
              amountDiffs: { type: 'integer', required: true },
              taxDiffs: { type: 'integer', required: true },
              orphanFilings: { type: 'integer', required: true },
              orphanLedger: { type: 'integer', required: true },
              invalidInvoices: { type: 'integer', required: true },
              invalidFilings: { type: 'integer', required: true },
              invalidLedger: { type: 'integer', required: true },
              duplicateInvoices: { type: 'integer', required: true },
              duplicateFilings: { type: 'integer', required: true },
              duplicateLedger: { type: 'integer', required: true },
              tolerance: { type: 'number', required: true },
              ok: { type: 'boolean', required: true },
            },
          },
          csv: { type: 'string', description: 'Present when format is csv.' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `tax reconciliation: ${value.summary.matched} matched, ${value.summary.missingInFiling} missing in filing, ${value.summary.missingInLedger} missing in ledger, ${value.summary.amountDiffs} amount diffs, ${value.summary.taxDiffs} tax diffs — ${value.summary.ok ? 'balanced' : 'needs review'}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const invoices = await loadRecords(args, 'invoices', 'invoicesPath', DEFAULT_INVOICES_PATH, 'invoices')
      const filings = await loadRecords(args, 'filings', 'filingsPath', DEFAULT_FILINGS_PATH, 'filings')
      const ledger = await loadRecords(args, 'ledger', 'ledgerPath', DEFAULT_LEDGER_PATH, 'ledger')
      const result = reconcile({ invoices, filings, ledger })
      const format = args?.format === 'csv' ? 'csv' : 'json'
      return {
        format,
        ...result,
        ...(format === 'csv' ? { csv: toCsv(result) } : {}),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: 'Reconcile tax records',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
