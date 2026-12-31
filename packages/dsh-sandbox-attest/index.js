import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  attest,
  drift,
  validateAttestation,
} from './lib/logic.js'

export const name = 'dsh-sandbox-attest'
export const inject = ['tools']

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

async function writeJsonFile(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmp, file)
}

async function loadSnapshot(inline, file, label) {
  if (inline !== undefined && inline !== null && typeof inline === 'object') return inline
  if (file) return readJsonFile(resolveMaybe(process.cwd(), file))
  throw new Error(`provide ${label} or ${label}Path`)
}

const ISSUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    field: { type: 'string', required: true },
    message: { type: 'string', required: true },
  },
}

const ATTESTATION_SCHEMA = {
  type: 'object',
  required: true,
  additionalProperties: false,
  properties: {
    sandboxMode: { type: 'string', required: true },
    network: {
      type: 'object',
      required: true,
      additionalProperties: false,
      properties: {
        mode: { type: 'string', required: true },
        allow: { type: 'array', required: true, items: { type: 'string' } },
        deny: { type: 'array', required: true, items: { type: 'string' } },
      },
    },
    filesystem: {
      type: 'object',
      required: true,
      additionalProperties: false,
      properties: {
        mode: { type: 'string', required: true },
        read: { type: 'array', required: true, items: { type: 'string' } },
        write: { type: 'array', required: true, items: { type: 'string' } },
      },
    },
    allowedTools: { type: 'array', required: true, items: { type: 'string' } },
    deniedTools: { type: 'array', required: true, items: { type: 'string' } },
    envHash: { type: 'string', required: true },
  },
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'sandbox_attest',
    description:
      'Build a normalized sandbox attestation from an inline config or config file. Returns the attestation, its canonical JSON, a sha256 digest, and validation warnings; optionally writes the result…',
    parameters: {
      config: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline snapshot: sandboxMode, network, filesystem, allowedTools, deniedTools, env (hashed only), envHash.',
      },
      configPath: {
        type: 'string',
        description: 'Path to a JSON snapshot; ignored when config is set.',
      },
      outPath: {
        type: 'string',
        description: 'Optional path to write the attestation envelope as JSON.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          hash: { type: 'string', required: true },
          canonical: { type: 'string', required: true },
          attestation: ATTESTATION_SCHEMA,
          valid: { type: 'boolean', required: true },
          errors: { type: 'array', required: true, items: ISSUE_SCHEMA },
          warnings: { type: 'array', required: true, items: ISSUE_SCHEMA },
          written: { type: 'boolean', required: true },
          outPath: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `sandbox attestation ${value.attestation.sandboxMode}: sha256 ${value.hash.slice(0, 12)}… (${value.valid ? 'valid' : `${value.errors.length} error(s)`})${value.written ? ` — written to ${value.outPath}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => !args?.outPath,
    async execute(args) {
      let config
      if (args?.config !== undefined && args.config !== null && typeof args.config === 'object') {
        config = args.config
      } else if (args?.configPath) {
        config = await readJsonFile(resolveMaybe(process.cwd(), args.configPath))
      } else {
        throw new Error('provide config or configPath')
      }

      const result = attest(config)
      const check = validateAttestation(result.attestation)
      let outPath = ''
      if (args?.outPath) {
        outPath = resolveMaybe(process.cwd(), args.outPath)
        await writeJsonFile(outPath, result)
      }

      return {
        hash: result.hash,
        canonical: result.canonical,
        attestation: result.attestation,
        valid: check.valid,
        errors: check.errors,
        warnings: check.warnings,
        written: Boolean(outPath),
        outPath,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.outPath ? 'Attest sandbox and write snapshot' : 'Attest sandbox configuration',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'sandbox_drift',
    description:
      'Compare a baseline sandbox attestation with a current one and return the changed top-level fields, before/after values, and validation status.',
    parameters: {
      baseline: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline baseline attestation (or an { attestation } envelope).',
      },
      baselinePath: {
        type: 'string',
        description: 'Path to a baseline JSON file; ignored when baseline is set.',
      },
      current: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline current attestation (or an { attestation } envelope).',
      },
      currentPath: {
        type: 'string',
        description: 'Path to a current JSON file; ignored when current is set.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          changed: { type: 'array', required: true, items: { type: 'string' } },
          count: { type: 'integer', required: true },
          drifted: { type: 'boolean', required: true },
          details: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                field: { type: 'string', required: true },
                before: { type: 'json', required: true },
                after: { type: 'json', required: true },
              },
            },
          },
          baselineValid: { type: 'boolean', required: true },
          currentValid: { type: 'boolean', required: true },
          baselineErrors: { type: 'array', required: true, items: ISSUE_SCHEMA },
          currentErrors: { type: 'array', required: true, items: ISSUE_SCHEMA },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.drifted
          ? `sandbox drift: ${value.count} changed field(s): ${value.changed.join(', ')}`
          : 'sandbox drift: no changes',
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const baseline = await loadSnapshot(args?.baseline, args?.baselinePath, 'baseline')
      const current = await loadSnapshot(args?.current, args?.currentPath, 'current')
      return drift(baseline, current)
    },
    presentCall: () => ({
      card: 'generic',
      title: 'Compare sandbox attestations',
      kind: 'other',
    }),
  }))
}
