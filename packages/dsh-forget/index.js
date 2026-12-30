import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  DEFAULT_RULES,
  applyPlan,
  normalizeRules,
  parseRecordsText,
  planForget,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-forget'
export const inject = ['tools']

const DEFAULT_RECORDS_PATH = '.dsh-forget/records.json'
const DEFAULT_RULES_PATH = '.dsh-forget/rules.json'
const DEFAULT_OUTPUT_PATH = '.dsh-forget/records.applied.json'

function recordsFile(args) {
  return resolveMaybe(process.cwd(), args?.recordsPath ?? DEFAULT_RECORDS_PATH)
}

function rulesFile(args) {
  return resolveMaybe(process.cwd(), args?.rulesPath ?? DEFAULT_RULES_PATH)
}

function outputFile(args) {
  return resolveMaybe(process.cwd(), args?.outputPath ?? DEFAULT_OUTPUT_PATH)
}

async function loadRecords(args) {
  if (Array.isArray(args?.records)) return args.records
  const file = recordsFile(args)
  try {
    return parseRecordsText(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`records file not found: ${file}`)
    throw error
  }
}

async function loadRules(args) {
  if (args?.rules !== undefined) return normalizeRules(args.rules)
  return normalizeRules(await readJson(rulesFile(args), DEFAULT_RULES))
}

function planItems(plan) {
  return [...plan.toDelete, ...plan.toRedact, ...plan.keep]
    .sort((a, b) => a.index - b.index)
    .map((entry) => ({
      index: entry.index,
      id: entry.id,
      type: entry.type,
      ageDays: entry.ageDays,
      action: entry.action,
      ruleId: entry.ruleId,
      reason: entry.reason,
    }))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'forget_plan',
    description:
      'Plan a retention pass over records without changing anything. Applies ordered rules (type and olderThanDays) with delete, redact, or keep and returns per-record decisions plus counts.',
    parameters: {
      recordsPath: { type: 'string', description: 'Records JSON/JSONL path; defaults to .dsh-forget/records.json.' },
      records: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline records; overrides recordsPath.' },
      rulesPath: { type: 'string', description: 'Rules JSON path; defaults to .dsh-forget/rules.json.' },
      rules: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline rules; overrides rulesPath.' },
      now: { type: 'string', description: 'ISO timestamp used to compute ages; defaults to the current time.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          delete: { type: 'integer', required: true },
          redact: { type: 'integer', required: true },
          keep: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          rules: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                index: { type: 'integer', required: true },
                id: { type: 'string', required: true },
                type: { type: 'string', required: true },
                ageDays: { type: 'number', required: true },
                action: { type: 'string', required: true, enum: ['delete', 'redact', 'keep'] },
                ruleId: { type: 'string', required: true },
                reason: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `forget plan: ${value.total} records — ${value.delete} delete, ${value.redact} redact, ${value.keep} keep (${value.malformed} malformed)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const plan = planForget(await loadRecords(args), await loadRules(args), args?.now)
      return {
        total: plan.counts.total,
        delete: plan.counts.delete,
        redact: plan.counts.redact,
        keep: plan.counts.keep,
        malformed: plan.malformed,
        rules: plan.rules,
        items: planItems(plan),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.recordsPath ? `Plan retention: ${args.recordsPath}` : 'Plan retention pass',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'forget_apply',
    description:
      'Apply a retention plan. Defaults to dryRun true; with dryRun false it writes the resulting records to outputPath and refuses to overwrite the source records file.',
    parameters: {
      recordsPath: { type: 'string', description: 'Records JSON/JSONL path; defaults to .dsh-forget/records.json.' },
      records: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline records; overrides recordsPath.' },
      rulesPath: { type: 'string', description: 'Rules JSON path; defaults to .dsh-forget/rules.json.' },
      rules: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Inline rules; overrides rulesPath.' },
      now: { type: 'string', description: 'ISO timestamp used to compute ages; defaults to the current time.' },
      dryRun: { type: 'boolean', description: 'When true (default), report the plan without writing.' },
      outputPath: { type: 'string', description: 'Destination JSON path; defaults to .dsh-forget/records.applied.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dryRun: { type: 'boolean', required: true },
          total: { type: 'integer', required: true },
          delete: { type: 'integer', required: true },
          redact: { type: 'integer', required: true },
          keep: { type: 'integer', required: true },
          applied: { type: 'integer', required: true },
          written: { type: 'boolean', required: true },
          outputPath: { type: 'string', required: true },
          deleted: { type: 'array', required: true, items: { type: 'string' } },
          redacted: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `forget apply${value.dryRun ? ' (dry run)' : ''}: ${value.delete} delete, ${value.redact} redact, ${value.applied} records remain${value.written ? ` -> ${value.outputPath}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun !== false,
    async execute(args) {
      const records = await loadRecords(args)
      const plan = planForget(records, await loadRules(args), args?.now)
      const appliedRecords = applyPlan(records, plan)
      const dryRun = args?.dryRun !== false
      const output = outputFile(args)
      const source = recordsFile(args)
      let written = false
      if (!dryRun) {
        if (output === source && !Array.isArray(args?.records)) {
          throw new Error(`outputPath must differ from recordsPath (${source}); dsh-forget does not overwrite its source`)
        }
        await writeJson(output, appliedRecords)
        written = true
      }
      return {
        dryRun,
        total: plan.counts.total,
        delete: plan.counts.delete,
        redact: plan.counts.redact,
        keep: plan.counts.keep,
        applied: appliedRecords.length,
        written,
        outputPath: output,
        deleted: plan.toDelete.map((entry) => entry.id),
        redacted: plan.toRedact.map((entry) => entry.id),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.dryRun === false ? 'Apply retention plan' : 'Preview retention plan',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
