import fs from 'node:fs/promises'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { checkTrial, summarizeTrial } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-clinical-trial'
export const inject = ['tools']

async function loadTrial(args) {
  if (args?.trial && typeof args.trial === 'object' && !Array.isArray(args.trial)) {
    return args.trial
  }
  if (typeof args?.trialPath === 'string' && args.trialPath.trim()) {
    const file = resolveMaybe(process.cwd(), args.trialPath.trim())
    return readJson(file, null)
  }
  throw new Error('trial_check requires trial (inline object) or trialPath (JSON file)')
}

function inputOptions(args) {
  const raw = typeof args?.asOf === 'string' ? args.asOf.trim() : ''
  if (!raw) return { asOf: undefined }
  const parsed = Date.parse(raw)
  if (!Number.isFinite(parsed)) throw new Error(`invalid asOf date: ${raw}`)
  return { asOf: new Date(parsed).toISOString() }
}

const TRIAL_PARAMETERS = {
  trial: {
    type: 'object',
    additionalProperties: true,
    description: 'Inline trial document set: { protocol, icf, aeLog, consent, monitoring, deviation }.',
  },
  trialPath: {
    type: 'string',
    description: 'Path to a trial document JSON file; ignored when trial is set.',
  },
  asOf: { type: 'string', description: 'ISO date used as today; defaults to now.' },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'trial_check',
    description:
      'Pre-check a clinical trial document set (protocol, ICF, consent records, AE log, monitoring, deviations) for missing documents, incomplete items, invalid or future dates, date-order problems…',
    parameters: TRIAL_PARAMETERS,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          trialId: { type: 'string', required: true },
          asOf: { type: 'string', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              trialId: { type: 'string', required: true },
              documents: { type: 'integer', required: true },
              present: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
              blocking: { type: 'integer', required: true },
              completeness: { type: 'integer', required: true },
              precheckClear: { type: 'boolean', required: true },
            },
          },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                document: { type: 'string', required: true },
                kind: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                message: { type: 'string', required: true },
                path: { type: 'string' },
                field: { type: 'string' },
                value: { type: 'string' },
                eventIndex: { type: 'integer' },
                open: { type: 'integer' },
              },
            },
          },
          documents: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                key: { type: 'string', required: true },
                label: { type: 'string', required: true },
                present: { type: 'boolean', required: true },
                kind: { type: 'string', required: true },
              },
            },
          },
          missingDocs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                key: { type: 'string', required: true },
                label: { type: 'string', required: true },
              },
            },
          },
          disclaimer: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `trial_check: ${value.summary.present}/${value.summary.documents} document(s) present, ${value.summary.findings} finding(s) — ${value.summary.critical} critical, ${value.summary.high} high. ${value.disclaimer}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return checkTrial(await loadTrial(args), inputOptions(args))
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Trial document check: ${args?.trialPath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'trial_summary',
    description:
      'Summarize clinical trial document completeness: present and missing documents, completeness percentage, and severity counts. This is a document checklist pre-check, not a GCP compliance conclusion.',
    parameters: TRIAL_PARAMETERS,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          trialId: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          present: { type: 'integer', required: true },
          missing: { type: 'integer', required: true },
          completeness: { type: 'integer', required: true },
          missingDocs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                key: { type: 'string', required: true },
                label: { type: 'string', required: true },
              },
            },
          },
          findings: {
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
              blocking: { type: 'integer', required: true },
            },
          },
          precheckClear: { type: 'boolean', required: true },
          disclaimer: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `trial_summary: ${value.present}/${value.total} document(s) present (${value.completeness}%), ${value.missing} missing, ${value.findings.blocking} blocking finding(s). ${value.disclaimer}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return summarizeTrial(await loadTrial(args), inputOptions(args))
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Trial document summary: ${args?.trialPath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
