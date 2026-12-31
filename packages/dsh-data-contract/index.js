import { defineTool } from '@deepseek-ai/dsh-tools'
import { diffContracts, validateContract } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-data-contract'
export const inject = ['tools']

const DEFAULT_CONTRACT_PATH = '.dsh-data-contract/contract.json'

async function loadContract(args) {
  if (args?.contract !== undefined) return args.contract
  const file = resolveMaybe(process.cwd(), args?.contractPath ?? DEFAULT_CONTRACT_PATH)
  const contract = await readJson(file, null)
  if (contract === null) throw new Error(`contract not found: ${file}`)
  return contract
}

async function loadData(args) {
  if (args?.data !== undefined) return args.data
  if (args?.dataPath) return readJson(resolveMaybe(process.cwd(), args.dataPath), null)
  throw new Error('provide data or dataPath')
}

async function loadSide(args, side) {
  if (args?.[side] !== undefined) return args[side]
  const file = args?.[`${side}Path`]
  if (!file) throw new Error(`provide ${side} or ${side}Path`)
  const contract = await readJson(resolveMaybe(process.cwd(), file), null)
  if (contract === null) throw new Error(`contract not found: ${file}`)
  return contract
}

const INLINE_JSON = {
  oneOf: [
    { type: 'object', additionalProperties: true },
    { type: 'array', items: { type: 'object', additionalProperties: true } },
  ],
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'contract_validate',
    description:
      'Validate a JSON object, an array of objects, or a JSON file against a field contract. Returns findings with field names, record indexes, and a category summary.',
    parameters: {
      dataPath: { type: 'string', description: 'Path to a JSON data file (object or array); ignored when data is set.' },
      data: { ...INLINE_JSON, description: 'Inline JSON object or array of objects; ignored when dataPath is set.' },
      contractPath: { type: 'string', description: 'Contract JSON path; defaults to .dsh-data-contract/contract.json.' },
      contract: { type: 'object', additionalProperties: true, description: 'Inline contract; overrides contractPath.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          contract: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              name: { type: 'string', required: true },
              fields: { type: 'integer', required: true },
            },
          },
          valid: { type: 'boolean', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                record: { type: 'integer', description: 'Zero-based record index for array input.' },
                field: { type: 'string', required: true },
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              records: { type: 'integer', required: true },
              fields: { type: 'integer', required: true },
              checks: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              type: { type: 'integer', required: true },
              range: { type: 'integer', required: true },
              pattern: { type: 'integer', required: true },
              enum: { type: 'integer', required: true },
              invalid: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `contract ${value.contract.name}: ${value.valid ? 'valid' : `${value.summary.findings} finding(s)`} across ${value.summary.records} record(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return validateContract(await loadData(args), await loadContract(args))
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Validate contract: ${args.dataPath ?? 'inline data'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'contract_diff',
    description:
      'Compare two field contracts and return added, removed, and changed fields with the normalized values before and after.',
    parameters: {
      aPath: { type: 'string', description: 'Path to the old contract JSON; ignored when a is set.' },
      a: { type: 'object', additionalProperties: true, description: 'Inline old contract; overrides aPath.' },
      bPath: { type: 'string', description: 'Path to the new contract JSON; ignored when b is set.' },
      b: { type: 'object', additionalProperties: true, description: 'Inline new contract; overrides bPath.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          a: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              name: { type: 'string', required: true },
              fields: { type: 'integer', required: true },
            },
          },
          b: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              name: { type: 'string', required: true },
              fields: { type: 'integer', required: true },
            },
          },
          added: { type: 'array', required: true, items: { type: 'string' } },
          removed: { type: 'array', required: true, items: { type: 'string' } },
          changed: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                field: { type: 'string', required: true },
                keys: { type: 'array', required: true, items: { type: 'string' } },
                from: { type: 'object', required: true, additionalProperties: true },
                to: { type: 'object', required: true, additionalProperties: true },
              },
            },
          },
          unchanged: { type: 'integer', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              added: { type: 'integer', required: true },
              removed: { type: 'integer', required: true },
              changed: { type: 'integer', required: true },
              unchanged: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `contract diff ${value.a.name} -> ${value.b.name}: +${value.summary.added} -${value.summary.removed} ~${value.summary.changed}, ${value.summary.unchanged} unchanged`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return diffContracts(await loadSide(args, 'a'), await loadSide(args, 'b'))
    },
    presentCall: () => ({ card: 'generic', title: 'Diff data contracts', kind: 'other' }),
  }))
}
