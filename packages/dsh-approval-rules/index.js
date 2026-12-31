import { defineTool } from '@deepseek-ai/dsh-tools'
import { evaluateApproval, normalizeRules, validateRules } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-approval-rules'
export const inject = ['tools']

const DEFAULT_RULES_PATH = '.dsh-approval/rules.json'

async function loadRules(args) {
  if (args?.rules && typeof args.rules === 'object' && !Array.isArray(args.rules)) {
    return { input: args.rules, source: 'inline' }
  }
  if (Array.isArray(args?.rules)) {
    return { input: args.rules, source: 'inline' }
  }
  const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_RULES_PATH)
  return { input: await readJson(file, { version: 1, rules: [] }), source: file }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'approval_evaluate',
    description:
      'Evaluate a tool request against declarative approval rules. Returns allow, ask, or deny with every matching rule and the winning reason. Deny beats ask, ask beats allow; no match returns ask.',
    parameters: {
      tool: { type: 'string', required: true, description: 'Tool name the agent intends to call.' },
      risk: { type: 'string', enum: ['low', 'medium', 'high', 'critical'], description: 'Optional request risk level.' },
      amount: { type: 'number', description: 'Optional monetary or numeric amount for amountOver rules.' },
      path: { type: 'string', description: 'Rules JSON path; defaults to .dsh-approval/rules.json.' },
      rules: { type: 'object', additionalProperties: true, description: 'Inline rules object; overrides path.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
          matched: { type: 'array', required: true, items: { type: 'string' } },
          matchedRules: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                action: { type: 'string', required: true, enum: ['allow', 'ask', 'deny'] },
                reason: { type: 'string', required: true },
              },
            },
          },
          matchedRuleId: { type: 'string', required: true },
          reason: { type: 'string', required: true },
          defaultApplied: { type: 'boolean', required: true },
          ruleCount: { type: 'integer', required: true },
          source: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `approval ${value.action.toUpperCase()} for ${value.matched.length ? value.matched.join(', ') : 'no matching rule'} — ${value.reason}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { input, source } = await loadRules(args)
      const result = evaluateApproval(input, args)
      return {
        action: result.action,
        matched: result.matched.map((rule) => rule.id),
        matchedRules: result.matched,
        matchedRuleId: result.matchedRuleId,
        reason: result.reason,
        defaultApplied: result.defaultApplied,
        ruleCount: normalizeRules(input).rules.length,
        source,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Evaluate approval: ${args.tool}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'approval_rules',
    description:
      'List and validate approval rules. Returns normalized rules and one error per missing/duplicate id, invalid action, risk, tool filter, or amount threshold. Use mode validate to return only the…',
    parameters: {
      mode: { type: 'string', enum: ['list', 'validate'], description: 'list (default) returns rules plus issues; validate returns only the verdict and issues.' },
      path: { type: 'string', description: 'Rules JSON path; defaults to .dsh-approval/rules.json.' },
      rules: { type: 'object', additionalProperties: true, description: 'Inline rules object; overrides path.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          mode: { type: 'string', required: true },
          source: { type: 'string', required: true },
          count: { type: 'integer', required: true },
          valid: { type: 'boolean', required: true },
          errors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                index: { type: 'integer' },
                ruleId: { type: 'string' },
              },
            },
          },
          warnings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
          rules: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                tool: { type: 'string', required: true },
                risk: { type: 'string', required: true },
                amountOver: { oneOf: [{ type: 'number' }, { type: 'null' }], required: true },
                action: { type: 'string', required: true },
                reason: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.mode === 'validate'
          ? `approval rules: ${value.valid ? 'valid' : `invalid (${value.errors.length} errors)`} — ${value.count} rules`
          : `approval rules: ${value.count} rules (${value.valid ? 'valid' : `${value.errors.length} errors`}); ${value.rules.map((rule) => `${rule.id}:${rule.action}`).join(', ')}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { input, source } = await loadRules(args)
      const mode = args?.mode === 'validate' ? 'validate' : 'list'
      const validation = validateRules(input)
      const rules = normalizeRules(input).rules.map((rule) => ({
        id: rule.id,
        tool: rule.tool,
        risk: rule.risk,
        amountOver: rule.amountOver,
        action: rule.action,
        reason: rule.reason,
      }))
      return {
        mode,
        source,
        count: validation.count,
        valid: validation.valid,
        errors: validation.errors,
        warnings: validation.warnings,
        rules: mode === 'validate' ? [] : rules,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.mode === 'validate' ? 'Validate approval rules' : 'List approval rules',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
