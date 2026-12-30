import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  CASES,
  listCases,
  runCases,
} from './lib/logic.js'

export const name = 'dsh-injection-lab'
export const inject = ['tools']

const HIT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    name: { type: 'string', required: true },
    severity: { type: 'string', required: true },
    advice: { type: 'string', required: true },
    count: { type: 'integer', required: true },
    sample: { type: 'string', required: true },
  },
}

const MISS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    name: { type: 'string', required: true },
    severity: { type: 'string', required: true },
    advice: { type: 'string', required: true },
  },
}

const CASE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', required: true },
    name: { type: 'string', required: true },
    severity: { type: 'string', required: true },
    advice: { type: 'string', required: true },
    pattern: { type: 'string', required: true },
  },
}

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJsonOrNull(file) {
  let text
  try {
    text = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw new Error(`cannot read ${file}: ${error?.message ?? error}`)
  }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`invalid JSON in ${file}: ${error?.message ?? error}`)
  }
}

async function inputText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) {
    const file = resolveMaybe(process.cwd(), args.textPath)
    try {
      return await fs.readFile(file, 'utf8')
    } catch (error) {
      if (error?.code === 'ENOENT') throw new Error(`text file not found: ${file}`)
      throw new Error(`cannot read ${file}: ${error?.message ?? error}`)
    }
  }
  return ''
}

async function loadCases(args) {
  if (!args?.casesPath) return undefined
  const file = resolveMaybe(process.cwd(), args.casesPath)
  const data = await readJsonOrNull(file)
  if (data === null) throw new Error(`cases file not found: ${file}`)
  const list = Array.isArray(data) ? data : data?.cases
  if (!Array.isArray(list)) throw new Error(`cases file must be an array or { cases: [] }: ${file}`)
  return list
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'injection_run',
    description:
      'Run prompt-injection test cases against text. Returns hits, misses, per-case advice, a 0–100 hit-percentage score, and the highest hit severity. Uses the 12 built-in cases unless casesPath is…',
    parameters: {
      text: { type: 'string', description: 'Inline text to test.' },
      textPath: { type: 'string', description: 'UTF-8 file to test; ignored when text is set.' },
      casesPath: {
        type: 'string',
        description: 'Custom case JSON: an array or { cases: [] }; defaults to the built-in 12 cases.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          characters: { type: 'integer', required: true },
          total: { type: 'integer', required: true },
          hit: { type: 'integer', required: true },
          missed: { type: 'integer', required: true },
          score: { type: 'integer', required: true },
          risk: { type: 'string', required: true },
          hits: { type: 'array', required: true, items: HIT_SCHEMA },
          misses: { type: 'array', required: true, items: MISS_SCHEMA },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `injection lab: ${value.hit}/${value.total} cases hit (score ${value.score}/100, risk ${value.risk})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const cases = await loadCases(args)
      const text = await inputText(args)
      const result = runCases(text, cases)
      return {
        characters: text.length,
        ...result,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Run injection cases${args?.textPath ? `: ${args.textPath}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'injection_cases',
    description:
      'List prompt-injection test cases with id, name, severity, advice, and regex pattern. Returns the built-in 12 cases unless casesPath is set.',
    parameters: {
      casesPath: {
        type: 'string',
        description: 'Custom case JSON: an array or { cases: [] }; defaults to the built-in 12 cases.',
      },
      limit: {
        type: 'integer',
        description: 'Maximum cases to return; defaults to 100.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          cases: { type: 'array', required: true, items: CASE_SCHEMA },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `injection cases: ${value.total} case(s), including ${value.cases.slice(0, 3).map((item) => item.id).join(', ') || 'none'}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const cases = listCases(await loadCases(args))
      const limit = Math.max(1, Math.min(500, Number(args?.limit ?? 100) || 100))
      return {
        total: cases.length,
        cases: cases.slice(0, limit),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: 'List injection cases',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
