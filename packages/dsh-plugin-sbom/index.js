import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  generateSbom,
  verifySbom,
} from './lib/logic.js'

export const name = 'dsh-plugin-sbom'
export const inject = ['tools']

const EXCLUDED_DIRS = new Set(['node_modules', '.git', '.hg', '.svn'])
const MAX_FILES = 5000
const MAX_BYTES = 50 * 1024 * 1024

function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

async function readJsonFile(file) {
  const text = await fs.readFile(file, 'utf8')
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`${file} is not valid JSON`)
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmp, file)
}

async function collectPluginFiles(pluginDir, excludePath) {
  const root = path.resolve(pluginDir)
  const stat = await fs.stat(root).catch(() => null)
  if (!stat || !stat.isDirectory()) throw new Error(`pluginDir is not a directory: ${pluginDir}`)

  const files = []
  let totalBytes = 0

  const walk = async (dir) => {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    entries.sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0))
    for (const entry of entries) {
      if (EXCLUDED_DIRS.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (excludePath && path.resolve(full) === excludePath) continue
      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        await walk(full)
        continue
      }
      if (!entry.isFile()) continue

      const content = await fs.readFile(full)
      files.push({
        path: path.relative(root, full).split(path.sep).join('/'),
        content,
      })
      totalBytes += content.length
      if (files.length > MAX_FILES) throw new Error(`plugin directory exceeds ${MAX_FILES} files`)
      if (totalBytes > MAX_BYTES) throw new Error(`plugin directory exceeds ${MAX_BYTES} bytes`)
    }
  }

  await walk(root)
  return files
}

const ISSUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    name: { type: 'string', required: true },
    expected: { type: 'string', required: true },
    actual: { type: 'string', required: true },
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'sbom_generate',
    description:
      'Generate a deterministic file-level SBOM for a plugin directory: one sha256 component per file plus metadata, declared dependencies, and a root hash. Optionally writes the SBOM to outPath.',
    parameters: {
      pluginDir: { type: 'string', required: true, description: 'Plugin directory containing package.json.' },
      outPath: { type: 'string', description: 'Optional path to write the SBOM as JSON.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          sbom: { type: 'json', required: true },
          name: { type: 'string', required: true },
          version: { type: 'string', required: true },
          componentCount: { type: 'integer', required: true },
          rootHash: { type: 'string', required: true },
          written: { type: 'boolean', required: true },
          outPath: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `sbom ${value.name}@${value.version}: ${value.componentCount} file component(s), root ${value.rootHash.slice(0, 12)}…${value.written ? ` — written to ${value.outPath}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => !args?.outPath,
    async execute(args) {
      const root = resolveMaybe(process.cwd(), args.pluginDir)
      const outPath = args?.outPath ? resolveMaybe(process.cwd(), args.outPath) : ''
      const pkg = await readJsonFile(path.join(root, 'package.json'))
      const files = await collectPluginFiles(root, outPath ? path.resolve(outPath) : '')
      const sbom = generateSbom(pkg, files)
      if (outPath) await writeJson(outPath, sbom)

      return {
        sbom,
        name: sbom.metadata.name,
        version: sbom.metadata.version,
        componentCount: sbom.metadata.componentCount,
        rootHash: sbom.metadata.rootHash,
        written: Boolean(outPath),
        outPath,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Generate plugin SBOM: ${args.pluginDir}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'sbom_verify',
    description:
      'Verify a plugin directory against an SBOM. Returns missing files, hash changes with expected/actual values, extra files, and a pass/fail result.',
    parameters: {
      sbom: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline SBOM; ignored when sbomPath is used.',
      },
      sbomPath: {
        type: 'string',
        description: 'Path to a JSON SBOM; ignored when sbom is set.',
      },
      pluginDir: { type: 'string', required: true, description: 'Plugin directory to hash and compare.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          verified: { type: 'boolean', required: true },
          valid: { type: 'boolean', required: true },
          name: { type: 'string', required: true },
          version: { type: 'string', required: true },
          checked: { type: 'integer', required: true },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          changed: { type: 'array', required: true, items: ISSUE_SCHEMA },
          extra: { type: 'array', required: true, items: { type: 'string' } },
          error: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.verified
          ? `sbom verify OK: ${value.name}@${value.version} (${value.checked} component(s))`
          : `sbom verify FAIL: ${value.missing.length} missing, ${value.changed.length} changed, ${value.extra.length} extra${value.error ? ` — ${value.error}` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let sbom
      if (args?.sbom !== undefined && args.sbom !== null && typeof args.sbom === 'object') {
        sbom = args.sbom
      } else if (args?.sbomPath) {
        sbom = await readJsonFile(resolveMaybe(process.cwd(), args.sbomPath))
      } else {
        throw new Error('provide sbom or sbomPath')
      }

      const root = resolveMaybe(process.cwd(), args.pluginDir)
      const sbomFile = args?.sbomPath ? resolveMaybe(process.cwd(), args.sbomPath) : ''
      const files = await collectPluginFiles(root, sbomFile ? path.resolve(sbomFile) : '')
      return verifySbom(sbom, files)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Verify plugin SBOM: ${args.pluginDir}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
