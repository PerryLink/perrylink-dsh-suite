import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  normalizeAdvisories,
  scanDependencies,
  summarize,
} from './lib/logic.js'

export const name = 'dsh-vuln-scan'
export const inject = ['tools']

const DEFAULT_DB_PATH = '.dsh-vuln/advisories.json'
const SEVERITY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    critical: { type: 'integer', required: true },
    high: { type: 'integer', required: true },
    medium: { type: 'integer', required: true },
    low: { type: 'integer', required: true },
    unknown: { type: 'integer', required: true },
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

async function loadDb(args) {
  const file = resolveMaybe(process.cwd(), args?.dbPath ?? DEFAULT_DB_PATH)
  const data = await readJsonOrNull(file)
  if (data === null) return { file, db: { advisories: [] } }
  if (Array.isArray(data)) return { file, db: { advisories: data } }
  if (!data || typeof data !== 'object' || !Array.isArray(data.advisories)) {
    throw new Error(`advisory db must be an array or { advisories: [] }: ${file}`)
  }
  return { file, db: data }
}

async function loadDeps(args) {
  if (Array.isArray(args?.deps)) return args.deps
  if (args?.depsPath) {
    const file = resolveMaybe(process.cwd(), args.depsPath)
    const data = await readJsonOrNull(file)
    if (data === null) throw new Error(`dependency file not found: ${file}`)
    return data
  }
  throw new Error('vuln_scan requires deps or depsPath')
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'vuln_scan',
    description:
      'Scan a dependency list against a local advisory database. Returns vulnerable findings with severity, the highest severity, and the packages with the most advisories. Performs no network access.',
    parameters: {
      depsPath: {
        type: 'string',
        description: 'JSON dependency file: an array of {name,version}, or a package.json-style object; defaults to none.',
      },
      deps: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline dependencies as [{name,version}]; takes precedence over depsPath.',
      },
      dbPath: {
        type: 'string',
        description: 'Advisory database JSON; defaults to .dsh-vuln/advisories.json.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dbPath: { type: 'string', required: true },
          dependencies: { type: 'integer', required: true },
          advisories: { type: 'integer', required: true },
          vulnerable: { type: 'integer', required: true },
          highest: { type: 'string', required: true },
          bySeverity: { ...SEVERITY_SCHEMA, required: true },
          topPackages: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                package: { type: 'string', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                package: { type: 'string', required: true },
                version: { type: 'string', required: true },
                affected: { type: 'string', required: true },
                severity: { type: 'string', required: true },
                title: { type: 'string', required: true },
                url: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.vulnerable === 0
          ? `vuln scan: no known advisories matched ${value.dependencies} dependencies`
          : `vuln scan: ${value.vulnerable} vulnerabilit${value.vulnerable === 1 ? 'y' : 'ies'} across ${value.dependencies} dependencies (highest: ${value.highest})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { file: dbFile, db } = await loadDb(args)
      const deps = await loadDeps(args)
      const scan = scanDependencies(deps, db)
      const summary = summarize(scan.findings)
      return {
        dbPath: dbFile,
        dependencies: scan.dependencies,
        advisories: scan.advisories,
        vulnerable: scan.findings.length,
        highest: summary.highest,
        bySeverity: summary.bySeverity,
        topPackages: summary.topPackages,
        findings: scan.findings,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Scan dependencies: ${args?.depsPath ?? 'inline list'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'vuln_db',
    description:
      'List advisories from the local advisory database, optionally filtered by package name. Returns advisory id, package, affected range, severity, title, and url.',
    parameters: {
      dbPath: {
        type: 'string',
        description: 'Advisory database JSON; defaults to .dsh-vuln/advisories.json.',
      },
      package: {
        type: 'string',
        description: 'Optional exact package name filter (case-insensitive).',
      },
      limit: {
        type: 'integer',
        description: 'Maximum advisories to return; defaults to 50.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dbPath: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          advisories: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                package: { type: 'string', required: true },
                affected: { type: 'string', required: true },
                severity: { type: 'string', required: true },
                title: { type: 'string', required: true },
                url: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.total === 0
          ? `vuln db: no advisories at ${value.dbPath}`
          : `vuln db: ${value.total} advisor${value.total === 1 ? 'y' : 'ies'} at ${value.dbPath}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { file, db } = await loadDb(args)
      const filter = String(args?.package ?? '').trim().toLowerCase()
      let advisories = normalizeAdvisories(db)
      if (filter) {
        advisories = advisories.filter((advisory) => advisory.package.toLowerCase() === filter)
      }
      const limit = Math.max(1, Math.min(500, Number(args?.limit ?? 50) || 50))
      return {
        dbPath: file,
        total: advisories.length,
        advisories: advisories.slice(0, limit),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `List advisories${args?.package ? `: ${args.package}` : ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
