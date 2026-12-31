import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { checkClaim, summarizeClaims } from './lib/logic.js'

export const name = 'dsh-claim-review'
export const inject = ['tools']

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error?.code === 'ENOENT') throw new Error(`file not found: ${file}`)
    if (error instanceof SyntaxError) throw new Error(`invalid JSON in ${file}: ${error.message}`)
    throw error
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'claim_check',
    description:
      'Check one medical or insurance claim for required documents, amount bounds, date logic and diagnosis rules. Returns findings and a severity summary. Rules are optional plain JSON.',
    parameters: {
      claim: { type: 'object', additionalProperties: true, description: 'Inline claim object.' },
      claimPath: { type: 'string', description: 'Path to a claim JSON file; used when claim is absent.' },
      rules: { type: 'object', additionalProperties: true, description: 'Inline rules object; defaults are conservative.' },
      rulesPath: { type: 'string', description: 'Path to a rules JSON file; used when rules is absent.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          claimId: { type: 'string', required: true },
          ok: { type: 'boolean', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                ruleId: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                kind: { type: 'string', required: true },
                message: { type: 'string', required: true },
                type: { type: 'string' },
                allowedTypes: { type: 'array', items: { type: 'string' } },
                document: { type: 'string' },
                amount: { type: 'number' },
                minAmount: { type: 'number' },
                maxAmount: { type: 'number' },
                field: { type: 'string' },
                value: { type: 'string' },
                service: { type: 'string' },
                submitted: { type: 'string' },
                lagDays: { type: 'integer' },
                maxSubmissionLagDays: { type: 'integer' },
                diagnosis: { type: 'string' },
                diagnosisWhitelist: { type: 'array', items: { type: 'string' } },
                diagnosisPatterns: { type: 'array', items: { type: 'string' } },
                patterns: { type: 'array', items: { type: 'string' } },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              total: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `claim ${value.claimId || '(no id)'}: ${value.ok ? 'ok' : 'review needed'} — ${value.summary.total} findings (${value.summary.high} high, ${value.summary.medium} medium)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let claim = args?.claim
      if (!claim || typeof claim !== 'object' || Array.isArray(claim)) {
        if (!args?.claimPath) throw new Error('claim or claimPath is required')
        claim = await readJson(resolveMaybe(process.cwd(), args.claimPath))
      }
      let rules = args?.rules
      if (!rules && args?.rulesPath) {
        rules = await readJson(resolveMaybe(process.cwd(), args.rulesPath))
      }
      return checkClaim(claim, rules)
    },
    presentCall: (args) => ({ card: 'generic', title: 'Review claim', kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'claim_summary',
    description:
      'Summarize a list of claims: count, total and average amount, amount by claim type, duplicate ids, missing documents/dates/diagnoses and the date range.',
    parameters: {
      claims: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline claim array.',
      },
      claimsPath: { type: 'string', description: 'Path to a claims JSON array; used when claims is absent.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'integer', required: true },
          malformed: { type: 'integer', required: true },
          totalAmount: { type: 'number', required: true },
          averageAmount: { type: 'number', required: true },
          byType: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                type: { type: 'string', required: true },
                count: { type: 'integer', required: true },
                amount: { type: 'number', required: true },
              },
            },
          },
          duplicateIds: { type: 'array', required: true, items: { type: 'string' } },
          missingDocuments: { type: 'integer', required: true },
          missingDates: { type: 'integer', required: true },
          diagnosisMissing: { type: 'integer', required: true },
          dateRange: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              from: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
              to: { oneOf: [{ type: 'string' }, { type: 'null' }], required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `claims: ${value.count} (${value.malformed} malformed), total ${value.totalAmount}, ${value.duplicateIds.length} duplicate ids`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let claims = args?.claims
      if (!Array.isArray(claims)) {
        if (!args?.claimsPath) throw new Error('claims or claimsPath is required')
        claims = await readJson(resolveMaybe(process.cwd(), args.claimsPath))
      }
      if (!Array.isArray(claims)) throw new Error('claims must be an array')
      return summarizeClaims(claims)
    },
    presentCall: (args) => ({ card: 'generic', title: 'Summarize claims', kind: 'other', rawInput: args }),
  }))
}
