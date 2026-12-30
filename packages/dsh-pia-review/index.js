import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { assessPrivacy, checklist } from './lib/logic.js'

export const name = 'dsh-pia-review'
export const inject = ['tools']

async function loadInput(args) {
  if (args?.input && typeof args.input === 'object' && !Array.isArray(args.input)) {
    return args.input
  }
  if (args?.inputPath) {
    const file = path.isAbsolute(args.inputPath)
      ? args.inputPath
      : path.resolve(process.cwd(), args.inputPath)
    const text = await fs.readFile(file, 'utf8')
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`input is not valid JSON: ${file}`)
    }
  }
  return {}
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'privacy_assess',
    description:
      'Assess a personal-data processing plan against PIPL/GDPR screening controls. Takes data types, purpose, retention days, cross-border transfer, consent, and third parties; returns…',
    parameters: {
      inputPath: { type: 'string', description: 'Path to a JSON plan. Ignored when input is supplied.' },
      input: {
        type: 'object',
        additionalProperties: true,
        description: 'Plan object: { dataTypes, purpose, retentionDays, crossBorder, consent, thirdParties }.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          risk: { type: 'string', required: true, enum: ['high', 'medium', 'low'] },
          score: { type: 'integer', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                level: { type: 'string', required: true },
                topic: { type: 'string', required: true },
                message: { type: 'string', required: true },
                basis: { type: 'string', required: true },
                recommendation: { type: 'string', required: true },
              },
            },
          },
          missingControls: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                level: { type: 'string', required: true },
                control: { type: 'string', required: true },
                why: { type: 'string', required: true },
                fix: { type: 'string', required: true },
              },
            },
          },
          recommendations: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              dataTypes: { type: 'array', required: true, items: { type: 'string' } },
              sensitiveTypes: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string', required: true },
                    label: { type: 'string', required: true },
                  },
                },
              },
              purpose: { type: 'string', required: true },
              retentionDays: { type: 'integer', required: true },
              retentionSpecified: { type: 'boolean', required: true },
              consent: { type: 'string', required: true },
              consentSeparate: { type: 'boolean', required: true },
              crossBorder: { type: 'boolean', required: true },
              crossBorderCountries: { type: 'array', required: true, items: { type: 'string' } },
              crossBorderMechanism: { type: 'string', required: true },
              thirdParties: { type: 'integer', required: true },
              dpiaCompleted: { type: 'boolean', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `privacy ${value.risk.toUpperCase()} risk: ${value.summary.high} high / ${value.summary.medium} medium / ${value.summary.low} low findings, ${value.missingControls.length} missing controls, score ${value.score}/100`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const result = assessPrivacy(await loadInput(args))
      return {
        ...result,
        summary: {
          ...result.summary,
          retentionDays: result.summary.retentionDays ?? 0,
          retentionSpecified: result.summary.retentionDays !== null,
        },
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Assess privacy impact', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'privacy_checklist',
    description:
      'Return the eight-item PIPL/GDPR privacy control checklist, with the evidence to request and the legal anchor for each item.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                title: { type: 'string', required: true },
                requirement: { type: 'string', required: true },
                evidence: { type: 'string', required: true },
                basis: { type: 'string', required: true },
                level: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `privacy checklist: ${value.count} items (${value.items.map((item) => item.id).join(', ')})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute() {
      const items = checklist()
      return { count: items.length, items }
    },
    presentCall: () => ({ card: 'generic', title: 'Show privacy checklist', kind: 'other' }),
  }))
}
