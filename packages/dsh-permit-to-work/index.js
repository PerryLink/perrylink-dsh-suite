import { defineTool } from '@deepseek-ai/dsh-tools'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'
import { approvePermit, checkPermit } from './lib/logic.js'

export const name = 'dsh-permit-to-work'
export const inject = ['tools']

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

async function loadPermit(args) {
  if (isPlainObject(args?.permit)) return args.permit
  if (args?.permitPath) {
    const file = resolveMaybe(process.cwd(), args.permitPath)
    const permit = await readJson(file, null)
    if (!isPlainObject(permit)) throw new Error(`permit not found or not a JSON object: ${file}`)
    return permit
  }
  throw new Error('permit or permitPath is required')
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'permit_check',
    description:
      'Check a permit-to-work record offline. Verifies required fields, built-in high-risk controls (hot work, confined space, working at height, electrical, excavation, lifting), required approvals…',
    parameters: {
      permit: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline permit object; overrides permitPath.',
      },
      permitPath: {
        type: 'string',
        description: 'Path to a permit JSON file; ignored when permit is set.',
      },
      now: {
        type: 'string',
        description: 'ISO 8601 time to evaluate; defaults to the current time.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          ok: { type: 'boolean', required: true },
          decision: { type: 'string', required: true },
          phase: { type: 'string', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                severity: { type: 'string', required: true },
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                field: { type: 'string' },
                index: { type: 'integer' },
                type: { type: 'string' },
                control: { type: 'string' },
                hazards: { type: 'integer' },
                start: { type: 'string' },
                end: { type: 'string' },
                role: { type: 'string' },
                at: { type: 'string' },
                status: { type: 'string' },
              },
            },
          },
          missingControls: { type: 'array', required: true, items: { type: 'string' } },
          missingApprovals: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              findings: { type: 'integer', required: true },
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
        text: `permit ${value.id || '(no id)'}: ${value.decision} — ${value.findings.length} findings, ${value.missingControls.length} missing controls, ${value.missingApprovals.length} missing approvals`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const permit = await loadPermit(args)
      return checkPermit(permit, args?.now)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Permit check: ${args.permit?.id ?? args.permitPath ?? 'permit'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'permit_approve',
    description:
      'Record one approval on a permit-to-work JSON file. Rejects duplicate, future-dated, expired, terminal, or control-blocked permits. Writes the updated permit to outPath, or back to permitPath…',
    parameters: {
      permitPath: {
        type: 'string',
        required: true,
        description: 'Path to the permit JSON file to read and update.',
      },
      approval: {
        type: 'object',
        additionalProperties: true,
        required: true,
        description: 'Approval to record: { role, name, at? }; at defaults to now.',
      },
      outPath: {
        type: 'string',
        description: 'Optional output path; defaults to permitPath (in-place update).',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          permitPath: { type: 'string', required: true },
          decision: { type: 'string', required: true },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                severity: { type: 'string', required: true },
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                field: { type: 'string' },
                index: { type: 'integer' },
                type: { type: 'string' },
                control: { type: 'string' },
                hazards: { type: 'integer' },
                start: { type: 'string' },
                end: { type: 'string' },
                role: { type: 'string' },
                at: { type: 'string' },
                status: { type: 'string' },
              },
            },
          },
          permit: { type: 'object', additionalProperties: true },
          error: { type: 'string' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `permit approval ${value.ok ? 'recorded' : 'rejected'}: ${value.decision} — ${value.permitPath}`,
      }],
    },
    async execute(args) {
      if (!args?.permitPath) throw new Error('permitPath is required')
      const source = resolveMaybe(process.cwd(), args.permitPath)
      const permit = await readJson(source, null)
      if (!isPlainObject(permit)) throw new Error(`permit not found or not a JSON object: ${source}`)
      const result = approvePermit(permit, args?.approval, new Date().toISOString())
      let output = source
      if (result.ok) {
        output = args?.outPath ? resolveMaybe(process.cwd(), args.outPath) : source
        await writeJson(output, result.permit)
      }
      const response = {
        ok: result.ok,
        permitPath: output,
        decision: result.check?.decision ?? 'invalid',
        findings: result.ok ? result.check.findings : result.findings,
      }
      if (result.ok) response.permit = result.permit
      else response.error = result.findings[0]?.message ?? 'approval rejected'
      return response
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Approve permit: ${args.permitPath}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
