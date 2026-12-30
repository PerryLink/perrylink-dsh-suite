import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  costOf,
  normalizePolicy,
  record,
  route,
  summarizeRecords,
} from './lib/logic.js'
import { appendJsonl, readJson, readJsonl, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-cost-router'
export const inject = ['tools']

const DEFAULT_POLICY_PATH = '.dsh-cost/policy.json'
const DEFAULT_RECORDS_PATH = '.dsh-cost/records.jsonl'

function policyFile(args) {
  return resolveMaybe(process.cwd(), args?.policyPath ?? DEFAULT_POLICY_PATH)
}

function recordsFile(args) {
  return resolveMaybe(process.cwd(), args?.recordsPath ?? DEFAULT_RECORDS_PATH)
}

async function loadPolicy(args) {
  return normalizePolicy(await readJson(policyFile(args), null))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'route_model',
    description:
      'Choose a model for one call from a price/quality policy and the remaining budget. Returns the chosen model, its estimated cost, a human-readable reason, and the other candidates with their…',
    parameters: {
      policyPath: { type: 'string', description: 'Policy JSON path; defaults to .dsh-cost/policy.json.' },
      tokensIn: { type: 'integer', required: true, description: 'Expected prompt tokens for the call.' },
      tokensOut: { type: 'integer', required: true, description: 'Expected completion tokens for the call.' },
      complexity: {
        oneOf: [{ type: 'string' }, { type: 'number' }],
        required: true,
        description: 'Task complexity: low, medium, high, or a 1-5 level (higher needs more quality).',
      },
      budgetLeft: { type: 'number', required: true, description: 'Remaining budget for this call, in the policy currency.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          model: { type: 'string', required: true },
          estimatedCost: { type: 'number', required: true },
          reason: { type: 'string', required: true },
          alternatives: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                model: { type: 'string', required: true },
                estimatedCost: { type: 'number', required: true },
                quality: { type: 'integer', required: true },
                withinBudget: { type: 'boolean', required: true },
                meetsQuality: { type: 'boolean', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `route: ${value.model} (est. ${value.estimatedCost}) — ${value.reason}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const policy = await loadPolicy(args)
      return route(policy, {
        tokensIn: args.tokensIn,
        tokensOut: args.tokensOut,
        complexity: args.complexity,
        budgetLeft: args.budgetLeft,
      })
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Route model for ${args.tokensIn}+${args.tokensOut} tokens (${args.complexity})`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'cost_record',
    description:
      'Append one model usage record to a JSONL cost log, pricing it from the policy when the model is known. Returns the recorded cost and the cumulative cost per model. Writes the log, never a model call.',
    parameters: {
      recordsPath: { type: 'string', description: 'Cost log path; defaults to .dsh-cost/records.jsonl.' },
      policyPath: { type: 'string', description: 'Policy used for pricing; defaults to .dsh-cost/policy.json.' },
      model: { type: 'string', required: true, description: 'Model name as it appears in the policy.' },
      tokensIn: { type: 'integer', required: true, description: 'Prompt tokens used.' },
      tokensOut: { type: 'integer', required: true, description: 'Completion tokens used.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          recorded: { type: 'boolean', required: true },
          model: { type: 'string', required: true },
          tokensIn: { type: 'number', required: true },
          tokensOut: { type: 'number', required: true },
          cost: { type: 'number', required: true },
          priced: { type: 'boolean', required: true },
          entries: { type: 'integer', required: true },
          totalCost: { type: 'number', required: true },
          byModel: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                model: { type: 'string', required: true },
                calls: { type: 'integer', required: true },
                tokensIn: { type: 'number', required: true },
                tokensOut: { type: 'number', required: true },
                cost: { type: 'number', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `cost_record: ${value.model} ${value.tokensIn}+${value.tokensOut} tokens = ${value.cost}${value.priced ? '' : ' (unpriced)'}; ${value.entries} records, total ${value.totalCost}`,
      }],
    },
    async execute(args) {
      const policy = await loadPolicy(args)
      const wanted = String(args.model).trim()
      const known = policy.models.find((model) => model.name.toLowerCase() === wanted.toLowerCase())
      const cost = known ? costOf(known, args.tokensIn, args.tokensOut) : 0
      const previous = await readJsonl(recordsFile(args))
      const next = record(previous, {
        model: wanted,
        tokensIn: args.tokensIn,
        tokensOut: args.tokensOut,
        cost,
        source: 'cost_record',
        ...(known ? {} : { note: 'model not found in policy; recorded with cost 0' }),
      })
      await appendJsonl(recordsFile(args), next[next.length - 1])
      const summary = summarizeRecords(next)
      return {
        recorded: true,
        model: wanted,
        tokensIn: next[next.length - 1].tokensIn,
        tokensOut: next[next.length - 1].tokensOut,
        cost,
        priced: Boolean(known),
        entries: summary.total,
        totalCost: summary.cost,
        byModel: summary.byModel,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Record cost: ${args.model}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
