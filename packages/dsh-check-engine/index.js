import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { listPacks, normalizePack, runPack, toSarif } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-check-engine'
export const inject = ['tools']

const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url))
const PACKS_DIR = path.join(PACKAGE_DIR, 'packs')
const BUILT_INS = ['tender', 'ehs']

async function loadPack(args) {
  if (args?.packPath) {
    const file = resolveMaybe(process.cwd(), args.packPath)
    return { pack: normalizePack(await readJson(file, null)), source: file }
  }
  const id = String(args?.packId ?? 'tender')
  const file = path.join(PACKS_DIR, `${id}.json`)
  return { pack: normalizePack(await readJson(file, null)), source: file }
}

async function inputText(args) {
  if (typeof args?.text === 'string') return args.text
  if (args?.textPath) return fs.readFile(resolveMaybe(process.cwd(), args.textPath), 'utf8')
  return ''
}

async function inputData(args) {
  if (args?.data && typeof args.data === 'object') return args.data
  if (args?.dataPath) return readJson(resolveMaybe(process.cwd(), args.dataPath), null)
  return undefined
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'check_run',
    description:
      'Run a declarative rule pack against text or a JSON object. Returns findings, severity counts, and optional SARIF 2.1.0. Built-in packs: tender, ehs.',
    parameters: {
      packId: { type: 'string', description: 'Built-in pack id: tender or ehs. Defaults to tender.' },
      packPath: { type: 'string', description: 'Custom pack JSON path; overrides packId.' },
      text: { type: 'string', description: 'Inline text to check.' },
      textPath: { type: 'string', description: 'Path to a UTF-8 text file to check; ignored when text is set.' },
      data: { type: 'object', additionalProperties: true, description: 'Inline JSON object for field rules.' },
      dataPath: { type: 'string', description: 'Path to a JSON object for field rules; ignored when data is set.' },
      format: { type: 'string', enum: ['json', 'sarif'], description: 'json (default) or sarif.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pack: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              name: { type: 'string', required: true },
              version: { type: 'string', required: true },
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
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                ruleId: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                message: { type: 'string', required: true },
                kind: { type: 'string', required: true },
                line: { type: 'integer' },
                match: { type: 'string' },
                field: { type: 'string' },
                value: { oneOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }, { type: 'null' }, { type: 'array' }, { type: 'object', additionalProperties: true }] },
                min: { type: 'number' },
                max: { type: 'number' },
              },
            },
          },
          sarif: { type: 'object', additionalProperties: true, description: 'Present when format is sarif.' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `check ${value.pack.id}: ${value.summary.total} findings (${value.summary.critical} critical, ${value.summary.high} high, ${value.summary.medium} medium)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { pack } = await loadPack(args)
      if (!pack || !Array.isArray(pack.rules) || pack.rules.length === 0) {
        throw new Error(`pack not found or empty: ${args?.packPath ?? args?.packId ?? 'tender'}`)
      }
      const result = runPack(pack, { text: await inputText(args), data: await inputData(args) })
      const response = { pack: result.pack, summary: result.summary, findings: result.findings }
      if (args?.format === 'sarif') response.sarif = toSarif(pack, result)
      return response
    },
    presentCall: (args) => ({ card: 'generic', title: `Run check pack: ${args.packId ?? 'tender'}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'check_packs',
    description: 'List the built-in check packs and any JSON packs in a directory.',
    parameters: {
      packsDir: { type: 'string', description: 'Optional directory with additional *.json packs.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          packs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                version: { type: 'string', required: true },
                rules: { type: 'integer', required: true },
                source: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{ type: 'text', text: `available packs: ${value.packs.map((pack) => pack.id).join(', ')}` }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const packs = []
      for (const id of BUILT_INS) {
        packs.push({ id, ...listPacks({ [id]: await readJson(path.join(PACKS_DIR, `${id}.json`), {}) })[0] })
      }
      if (args?.packsDir) {
        const dir = resolveMaybe(process.cwd(), args.packsDir)
        const entries = await fs.readdir(dir).catch(() => [])
        for (const entry of entries.filter((file) => file.endsWith('.json'))) {
          const pack = await readJson(path.join(dir, entry), null)
          if (pack && Array.isArray(pack.rules)) {
            const normalized = normalizePack(pack)
            packs.push({ id: normalized.id, name: normalized.name, version: normalized.version, rules: normalized.rules.length, source: path.join(dir, entry) })
          }
        }
      }
      return { packs }
    },
    presentCall: () => ({ card: 'generic', title: 'List check packs', kind: 'other' }),
  }))
}
