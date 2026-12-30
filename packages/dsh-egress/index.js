import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  DEFAULT_POLICY,
  auditRecord,
  evaluate,
  normalizePolicy,
  summarizeAudit,
} from './lib/logic.js'
import { appendJsonl, readJson, readJsonl, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-egress'
export const inject = ['tools']

const DEFAULT_POLICY_PATH = '.dsh-egress/policy.json'
const DEFAULT_AUDIT_PATH = '.dsh-egress/audit.jsonl'

function policyFile(args) {
  return resolveMaybe(process.cwd(), args?.policyPath ?? DEFAULT_POLICY_PATH)
}

function auditFile(args) {
  return resolveMaybe(process.cwd(), args?.auditPath ?? DEFAULT_AUDIT_PATH)
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'egress_check',
    description:
      'Evaluate one outbound URL against the workspace egress policy and append the decision to the audit log. Returns allow, deny, or ask with the matched rule ids.',
    parameters: {
      url: { type: 'string', required: true, description: 'Absolute URL the agent intends to reach.' },
      method: { type: 'string', description: 'HTTP method; defaults to GET.' },
      policyPath: { type: 'string', description: 'Policy JSON path; defaults to .dsh-egress/policy.json.' },
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-egress/audit.jsonl.' },
      dryRun: { type: 'boolean', description: 'When true, evaluate without writing an audit record.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true, enum: ['allow', 'deny', 'ask'] },
          host: { type: 'string', required: true },
          method: { type: 'string', required: true },
          matchedRules: { type: 'array', required: true, items: { type: 'string' } },
          policyDefault: { type: 'string', required: true },
          audited: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `egress ${value.action.toUpperCase()} ${value.method} ${value.host}${value.matchedRules.length ? ` (rules: ${value.matchedRules.join(', ')})` : ' (default policy)'}${value.audited ? ' — audited' : ''}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const policy = normalizePolicy(await readJson(policyFile(args), DEFAULT_POLICY))
      const result = evaluate(args, policy)
      const audited = args?.dryRun !== true
      if (audited) {
        await appendJsonl(auditFile(args), auditRecord(result, { source: 'egress_check' }))
      }
      return {
        action: result.action,
        host: result.target.host,
        method: result.target.method,
        matchedRules: result.matchedRules.map((rule) => rule.id),
        policyDefault: result.policyDefault,
        audited,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Check egress: ${args.url}`, kind: 'fetch', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'egress_audit',
    description:
      'Summarize the egress audit log: counts by action, top hosts, methods, and the most recent decisions.',
    parameters: {
      auditPath: { type: 'string', description: 'Audit JSONL path; defaults to .dsh-egress/audit.jsonl.' },
      limit: { type: 'integer', description: 'Maximum recent records to return; defaults to 20.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          allow: { type: 'integer', required: true },
          deny: { type: 'integer', required: true },
          ask: { type: 'integer', required: true },
          topHosts: { type: 'array', required: true, items: { type: 'object', additionalProperties: false, properties: { host: { type: 'string', required: true }, count: { type: 'integer', required: true } } } },
          recent: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: true,
              properties: {
                ts: { type: 'string' },
                action: { type: 'string' },
                url: { type: 'string' },
                method: { type: 'string' },
                host: { type: 'string' },
                port: { type: 'integer' },
                path: { type: 'string' },
                matchedRules: { type: 'array', items: { type: 'string' } },
                source: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `egress audit: ${value.total} records (${value.allow} allow, ${value.deny} deny, ${value.ask} ask, ${value.malformed} malformed); top host: ${value.topHosts[0]?.host ?? 'none'}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const records = await readJsonl(auditFile(args))
      const summary = summarizeAudit(records)
      const limit = Math.max(1, Math.min(200, Number(args?.limit ?? 20)))
      return {
        total: summary.total,
        malformed: summary.malformed,
        allow: summary.byAction.allow,
        deny: summary.byAction.deny,
        ask: summary.byAction.ask,
        topHosts: summary.topHosts,
        recent: summary.recent.slice(-limit),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Summarize egress audit', kind: 'other' }),
  }))
}
