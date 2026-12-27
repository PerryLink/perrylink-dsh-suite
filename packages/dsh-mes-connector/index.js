import { defineTool } from '@deepseek-ai/dsh-tools'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'
import { mapRecords, validateMapping } from './lib/logic.js'

export const name = 'dsh-mes-connector'
export const inject = ['tools']

async function loadMapping(args) {
  if (args?.mapping && typeof args.mapping === 'object' && !Array.isArray(args.mapping)) return args.mapping
  if (args?.mappingPath) {
    return readJson(resolveMaybe(process.cwd(), args.mappingPath), null)
  }
  throw new Error('mapping or mappingPath is required')
}

async function loadRecords(args) {
  if (Array.isArray(args?.records)) return args.records
  if (args?.recordsPath) {
    return readJson(resolveMaybe(process.cwd(), args.recordsPath), null)
  }
  throw new Error('records or recordsPath is required')
}

export function apply(ctx) {
  if (ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'mes_map',
    description:
      'Map flat JSON records through an offline MES/ERP field mapping. Applies direct, number, date, or uppercase transforms, returns mapped records plus row errors and mapping validation errors. Reads local JSON only; it does not connect to a live MES.',
    parameters: {
      records: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline source records; overrides recordsPath.',
      },
      recordsPath: {
        type: 'string',
        description: 'Path to a JSON array of source records; ignored when records is set.',
      },
      mapping: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline mapping object; overrides mappingPath.',
      },
      mappingPath: {
        type: 'string',
        description: 'Path to a mapping JSON file; ignored when mapping is set.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          summary: { type: 'object', required: true, additionalProperties: true },
          records: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
          errors: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
          mappingErrors: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
          warnings: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `MES map: ${value.summary.mappedRows}/${value.summary.inputRows} rows mapped, ${value.summary.errors} row errors, ${value.summary.mappingErrors} mapping errors`,
      }],
    },
    async execute(args) {
      const records = await loadRecords(args)
      const mapping = await loadMapping(args)
      return mapRecords(records, mapping)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Map MES records: ${args.recordsPath ?? args.mappingPath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'mes_validate',
    description:
      'Validate an MES/ERP field mapping offline. Reports missing or ill-typed field lists and rules, unknown transforms, undeclared source/target fields, duplicate targets, and unused fields. Does not read or write records.',
    parameters: {
      mapping: {
        type: 'object',
        additionalProperties: true,
        required: true,
        description: 'Mapping object: { sourceFields, targetFields, rules }.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          summary: { type: 'object', required: true, additionalProperties: true },
          errors: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
          warnings: {
            type: 'array',
            required: true,
            items: { type: 'object', additionalProperties: true },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `MES mapping: ${value.ok ? 'valid' : 'invalid'} — ${value.errors.length} errors, ${value.warnings.length} warnings, ${value.summary.rules} rules`,
      }],
    },
    async execute(args) {
      return validateMapping(args?.mapping)
    },
    presentCall: (args) => ({ card: 'generic', title: 'Validate MES mapping', kind: 'other', rawInput: args }),
  }))
}
