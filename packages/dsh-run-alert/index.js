import { defineTool } from '@deepseek-ai/dsh-tools'
import { alertSummary, checkAlerts, normalizeRules } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-run-alert'
export const inject = ['tools']

const DEFAULT_RULES_PATH = '.dsh-alert/rules.json'

function rulesFile(args) {
  return resolveMaybe(process.cwd(), typeof args?.rulesPath === 'string' && args.rulesPath.trim()
    ? args.rulesPath.trim()
    : DEFAULT_RULES_PATH)
}

function ruleSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      id: { type: 'string', required: true },
      metric: { type: 'string', required: true, enum: ['failureRate', 'cost', 'durationMs', 'tokens'] },
      op: { type: 'string', required: true, enum: ['>', '<', '>='] },
      threshold: { type: 'number', required: true },
      window: { type: 'integer', required: true },
    },
  }
}

function resultEntrySchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      id: { type: 'string', required: true },
      metric: { type: 'string', required: true },
      op: { type: 'string', required: true },
      threshold: { type: 'number', required: true },
      window: { type: 'integer', required: true },
      value: {
        oneOf: [{ type: 'number' }, { type: 'null' }],
        required: true,
      },
      samples: { type: 'integer', required: true },
      reason: { type: 'string', required: true },
    },
  }
}

function invalidSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      index: { type: 'integer', required: true },
      id: { type: 'string', required: true },
      reason: { type: 'string', required: true },
    },
  }
}

function metricCountsSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      triggered: { type: 'integer', required: true },
      untriggered: { type: 'integer', required: true },
    },
  }
}

function summarySchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      total: { type: 'integer', required: true },
      triggered: { type: 'integer', required: true },
      untriggered: { type: 'integer', required: true },
      invalid: { type: 'integer', required: true },
      ok: { type: 'boolean', required: true },
      headline: { type: 'string', required: true },
      byMetric: {
        type: 'object',
        required: true,
        additionalProperties: false,
        properties: {
          failureRate: { ...metricCountsSchema(), required: true },
          cost: { ...metricCountsSchema(), required: true },
          durationMs: { ...metricCountsSchema(), required: true },
          tokens: { ...metricCountsSchema(), required: true },
        },
      },
    },
  }
}

async function loadRules(args) {
  const file = rulesFile(args)
  const document = await readJson(file, null)
  if (document === null || document === undefined) {
    throw new Error(`alert rules file not found: ${file}`)
  }
  return { document, file }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'alert_check',
    description:
      'Evaluate run-alert rules against current metrics. Returns triggered rules, every untriggered rule with its comparison or missing-data reason, invalid rules, and a summary. Does not call any…',
    parameters: {
      rulesPath: { type: 'string', description: 'Rules JSON path; defaults to .dsh-alert/rules.json.' },
      metrics: {
        type: 'object',
        required: true,
        additionalProperties: true,
        description: 'Metric values keyed by failureRate, cost, durationMs, or tokens; each may be a number, numeric string, { value }, or an array of samples.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          triggered: { type: 'array', required: true, items: resultEntrySchema() },
          untriggered: { type: 'array', required: true, items: resultEntrySchema() },
          invalid: { type: 'array', required: true, items: invalidSchema() },
          summary: { ...summarySchema(), required: true },
        },
      },
      render: (_args, value) => {
        const top = value.triggered
          .slice(0, 3)
          .map((entry) => `${entry.id} (${entry.metric} ${entry.value} ${entry.op} ${entry.threshold})`)
          .join(', ')
        return [{
          type: 'text',
          text: `${value.summary.headline}${top ? ` — ${top}` : ''}`,
        }]
      },
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { document } = await loadRules(args)
      const result = checkAlerts(document, args?.metrics)
      const summary = alertSummary(result)
      return {
        ok: summary.ok,
        triggered: result.triggered,
        untriggered: result.untriggered,
        invalid: result.invalid,
        summary,
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Check run alerts', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'alert_rules',
    description:
      'List or validate the run-alert rules file. Validation reports each invalid rule with its index and reason, plus whether the document is usable.',
    parameters: {
      action: { type: 'string', enum: ['list', 'validate'], description: 'list (default) or validate.' },
      rulesPath: { type: 'string', description: 'Rules JSON path; defaults to .dsh-alert/rules.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['list', 'validate'] },
          valid: { type: 'boolean', required: true },
          total: { type: 'integer', required: true },
          rules: { type: 'array', required: true, items: ruleSchema() },
          invalid: { type: 'array', required: true, items: invalidSchema() },
          path: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.action === 'validate'
          ? `alert rules ${value.valid ? 'valid' : 'invalid'}: ${value.rules.length} usable, ${value.invalid.length} rejected`
          : `alert rules: ${value.rules.length} usable, ${value.invalid.length} rejected`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const action = args?.action === 'validate' ? 'validate' : 'list'
      const { document, file } = await loadRules(args)
      const { rules, invalid } = normalizeRules(document)
      return {
        action,
        valid: rules.length > 0 && invalid.length === 0,
        total: rules.length + invalid.length,
        rules,
        invalid,
        path: file,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.action === 'validate' ? 'Validate alert rules' : 'List alert rules',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
