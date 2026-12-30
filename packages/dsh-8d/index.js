import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { checkEightD, stepGuide, template } from './lib/logic.js'

export const name = 'dsh-8d'
export const inject = ['tools']

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

async function loadInput(args) {
  if (args?.input && typeof args.input === 'object' && !Array.isArray(args.input)) {
    return args.input
  }
  if (args?.inputPath) {
    const file = resolveMaybe(args.inputPath)
    const text = await fs.readFile(file, 'utf8')
    try {
      return JSON.parse(text)
    } catch {
      throw new Error(`input is not valid JSON: ${file}`)
    }
  }
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) return fs.readFile(resolveMaybe(args.textPath), 'utf8')
  return {}
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'eightd_check',
    description:
      'Check an 8D/CAPA report for all eight disciplines and their key elements. Accepts an object with d1–d8, a JSON file path, or plain text with D1–D8 headings; returns per-step status, findings…',
    parameters: {
      input: {
        type: 'object',
        additionalProperties: true,
        description: 'Report object with d1–d8; values may be strings, arrays, or nested objects.',
      },
      inputPath: { type: 'string', description: 'Path to a JSON report object; ignored when input is supplied.' },
      text: { type: 'string', description: 'Plain report text with D1–D8 headings.' },
      textPath: { type: 'string', description: 'Path to a UTF-8 report file; ignored when text is supplied.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'string', required: true },
                title: { type: 'string', required: true },
                kind: { type: 'string', required: true, enum: ['missing-step', 'missing-element', 'too-brief'] },
                severity: { type: 'string', required: true, enum: ['high', 'medium', 'low'] },
                message: { type: 'string', required: true },
                element: { type: 'string' },
                chars: { type: 'integer' },
                minChars: { type: 'integer' },
              },
            },
          },
          steps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'string', required: true },
                title: { type: 'string', required: true },
                status: { type: 'string', required: true, enum: ['pass', 'partial', 'missing'] },
                chars: { type: 'integer', required: true },
                presentElements: { type: 'array', required: true, items: { type: 'string' } },
                missingElements: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              steps: { type: 'integer', required: true },
              pass: { type: 'integer', required: true },
              partial: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              score: { type: 'integer', required: true },
              ready: { type: 'boolean', required: true },
              missingSteps: { type: 'array', required: true, items: { type: 'string' } },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `8D check: ${value.summary.score}/100 — ${value.summary.pass}/8 steps pass, ${value.summary.partial} partial, ${value.summary.missing} missing, ${value.summary.findings} findings${value.summary.ready ? '; ready for review' : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return checkEightD(await loadInput(args))
    },
    presentCall: () => ({ card: 'generic', title: 'Check 8D / CAPA report', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'eightd_template',
    description:
      'Return a Markdown 8D/CAPA report template with prompts for every discipline, plus the key-element guide used by eightd_check.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          template: { type: 'string', required: true },
          steps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                step: { type: 'string', required: true },
                title: { type: 'string', required: true },
                minChars: { type: 'integer', required: true },
                elements: {
                  type: 'array',
                  required: true,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      id: { type: 'string', required: true },
                      label: { type: 'string', required: true },
                      severity: { type: 'string', required: true, enum: ['high', 'medium', 'low'] },
                    },
                  },
                },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `8D template: ${value.steps.length} disciplines, ${value.template.length} characters`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute() {
      return { template: template(), steps: stepGuide() }
    },
    presentCall: () => ({ card: 'generic', title: 'Show 8D template', kind: 'other' }),
  }))
}
