import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  buildManifest,
  checkManifest,
  normalizeManifest,
  toMarkdown,
} from './lib/logic.js'
import { readJson, resolveMaybe, toPosix, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-data-repro'
export const inject = ['tools']

const DEFAULT_MANIFEST_PATH = '.dsh-repro/manifest.json'
const MAX_FILES = 5000

function hashBytes(content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

async function walkFiles(root, { maxFiles = MAX_FILES, exclude = new Set() } = {}) {
  const files = []
  let truncated = false

  async function walk(dir, prefix) {
    if (truncated) return
    let entries
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    for (const entry of entries) {
      if (files.length >= maxFiles) {
        truncated = true
        return
      }
      const absolute = path.join(dir, entry.name)
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        if (entry.name === '.git' || entry.name === 'node_modules' || entry.name.startsWith('.dsh-')) continue
        await walk(absolute, relative)
      } else if (entry.isFile()) {
        if (exclude.has(absolute)) continue
        files.push(relative)
      }
    }
  }

  await walk(root, '')
  return { files, truncated }
}

async function hashRelative(root, relatives, { strict = false } = {}) {
  const entries = []
  let skipped = 0
  for (const relative of relatives) {
    try {
      const content = await fs.readFile(path.join(root, relative))
      entries.push({ path: relative, sha256: hashBytes(content) })
    } catch (error) {
      if (strict) throw new Error(`cannot read file: ${relative} (${error.code ?? error.message})`)
      skipped += 1
    }
  }
  return { entries, skipped }
}

function explicitFiles(args, root) {
  if (!Array.isArray(args?.files)) return []
  const picked = []
  for (const item of args.files) {
    if (typeof item !== 'string' || item.trim() === '') continue
    const absolute = resolveMaybe(root, item)
    const relative = toPosix(path.relative(root, absolute))
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new Error(`file is outside dir: ${item}`)
    }
    picked.push(relative)
  }
  return picked
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'repro_pack',
    description:
      'Create a reproducibility manifest for a directory or an explicit file list. Records sorted relative paths with SHA-256, environment values, and commands, then writes the JSON manifest.',
    parameters: {
      dir: { type: 'string', description: 'Directory to scan; defaults to the current working directory.' },
      files: { type: 'array', items: { type: 'string' }, description: 'Explicit paths relative to dir; when set, no directory walk happens.' },
      outPath: { type: 'string', description: 'Manifest output path; defaults to .dsh-repro/manifest.json.' },
      markdownPath: { type: 'string', description: 'Optional path for a Markdown report.' },
      env: { type: 'object', additionalProperties: true, description: 'Extra environment values; Node/platform/arch are added automatically.' },
      commands: { type: 'array', items: { type: 'string' }, description: 'Reproduction commands to record.' },
      maxFiles: { type: 'integer', description: 'Walk limit; defaults to 5000.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          outPath: { type: 'string', required: true },
          fileCount: { type: 'integer', required: true },
          hashedCount: { type: 'integer', required: true },
          envKeys: { type: 'array', required: true, items: { type: 'string' } },
          commandCount: { type: 'integer', required: true },
          truncated: { type: 'boolean', required: true },
          skipped: { type: 'integer', required: true },
          markdownPath: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `repro pack: ${value.fileCount} files, ${value.hashedCount} hashed → ${value.outPath}${value.truncated ? ' (walk truncated)' : ''}`,
      }],
    },
    async execute(args) {
      const cwd = process.cwd()
      const root = resolveMaybe(cwd, args?.dir ?? '.')
      const outFile = resolveMaybe(cwd, args?.outPath ?? DEFAULT_MANIFEST_PATH)
      const markdownFile = args?.markdownPath ? resolveMaybe(cwd, args.markdownPath) : null
      const explicit = explicitFiles(args, root)
      const maxFiles = Math.max(1, Math.min(20000, Number(args?.maxFiles) || MAX_FILES))
      const exclude = new Set([outFile, ...(markdownFile ? [markdownFile] : [])])

      let relatives
      let truncated = false
      if (explicit.length > 0) {
        relatives = explicit
      } else {
        const walked = await walkFiles(root, { maxFiles, exclude })
        relatives = walked.files
        truncated = walked.truncated
      }

      const { entries, skipped } = await hashRelative(root, relatives, { strict: explicit.length > 0 })
      const manifest = buildManifest(entries, {
        env: {
          node: process.version,
          platform: process.platform,
          arch: process.arch,
          ...(args?.env && typeof args.env === 'object' ? args.env : {}),
        },
        commands: args?.commands,
      })
      await writeJson(outFile, manifest)

      if (markdownFile) {
        await fs.mkdir(path.dirname(markdownFile), { recursive: true })
        await fs.writeFile(markdownFile, toMarkdown(manifest), 'utf8')
      }

      return {
        outPath: outFile,
        fileCount: manifest.files.length,
        hashedCount: manifest.files.filter((file) => file.sha256).length,
        envKeys: Object.keys(manifest.env).sort(),
        commandCount: manifest.commands.length,
        truncated,
        skipped,
        ...(markdownFile ? { markdownPath: markdownFile } : {}),
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Pack reproducibility manifest${args?.dir ? `: ${args.dir}` : ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'repro_check',
    description:
      'Compare a stored or inline reproducibility manifest against the current files in a directory. Returns missing, changed, and extra paths plus a strict ok flag.',
    parameters: {
      manifestPath: { type: 'string', description: 'Manifest JSON path; defaults to .dsh-repro/manifest.json.' },
      manifest: { type: 'object', additionalProperties: true, description: 'Inline manifest; overrides manifestPath.' },
      dir: { type: 'string', description: 'Directory to verify; defaults to the current working directory.' },
      maxFiles: { type: 'integer', description: 'Walk limit; defaults to 5000.' },
      limit: { type: 'integer', description: 'Maximum paths returned per list; defaults to 100.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          expected: { type: 'integer', required: true },
          scanned: { type: 'integer', required: true },
          truncated: { type: 'boolean', required: true },
          missingCount: { type: 'integer', required: true },
          changedCount: { type: 'integer', required: true },
          extraCount: { type: 'integer', required: true },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          changed: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                path: { type: 'string', required: true },
                expected: { type: 'string', required: true },
                actual: { type: 'string', required: true },
              },
            },
          },
          extra: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `repro check: ${value.ok ? 'OK' : 'DRIFT'} — ${value.missingCount} missing, ${value.changedCount} changed, ${value.extraCount} extra (${value.scanned} scanned)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const cwd = process.cwd()
      const root = resolveMaybe(cwd, args?.dir ?? '.')
      const maxFiles = Math.max(1, Math.min(20000, Number(args?.maxFiles) || MAX_FILES))
      const limit = Math.max(1, Math.min(1000, Number(args?.limit) || 100))

      let sourceFile = null
      let raw = null
      if (args?.manifest && typeof args.manifest === 'object') {
        raw = args.manifest
      } else {
        sourceFile = resolveMaybe(cwd, args?.manifestPath ?? DEFAULT_MANIFEST_PATH)
        raw = await readJson(sourceFile, null)
        if (!raw) throw new Error(`manifest not found: ${sourceFile}`)
      }
      const manifest = normalizeManifest(raw)
      const exclude = new Set(sourceFile ? [sourceFile] : [])
      const walked = await walkFiles(root, { maxFiles, exclude })
      const { entries } = await hashRelative(root, walked.files)
      const result = checkManifest(manifest, entries)

      return {
        ok: result.ok,
        expected: result.expected,
        scanned: result.actual,
        truncated: walked.truncated,
        missingCount: result.missing.length,
        changedCount: result.changed.length,
        extraCount: result.extra.length,
        missing: result.missing.slice(0, limit),
        changed: result.changed.slice(0, limit),
        extra: result.extra.slice(0, limit),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Check reproducibility manifest', kind: 'other' }),
  }))
}
