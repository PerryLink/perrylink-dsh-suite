import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  applyPlan,
  exportProfile,
  importPlan,
  validateProfile,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-profile-migrate'
export const inject = ['tools']

async function loadProfile(args, inlineField, pathField, label) {
  if (args?.[inlineField] && typeof args[inlineField] === 'object') {
    return { value: args[inlineField], source: inlineField }
  }
  const rawPath = args?.[pathField]
  if (!rawPath) throw new Error(`${pathField} or ${inlineField} is required for ${label}`)
  const file = resolveMaybe(process.cwd(), rawPath)
  const value = await readJson(file, null)
  if (!value) throw new Error(`${label} not found or invalid JSON: ${file}`)
  return { value, source: file }
}

function planOutput(plan) {
  return {
    added: plan.added,
    removed: plan.removed,
    changed: plan.changed,
    conflict: plan.conflict,
    unchanged: plan.unchanged,
    settingsChanged: plan.settings.changed,
    summary: plan.summary,
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'profile_export',
    description:
      'Normalize a profile plugin set into the portable export shape {version, plugins, settings}, validate it, and optionally write it to a JSON file. Returns the normalized profile and a short summary.',
    parameters: {
      input: { type: 'object', additionalProperties: true, description: 'Inline profile object, or a plugins array shorthand.' },
      inputPath: { type: 'string', description: 'Profile JSON path; ignored when input is set.' },
      outPath: { type: 'string', description: 'Optional path to write the normalized export JSON.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          version: { type: 'integer', required: true },
          pluginCount: { type: 'integer', required: true },
          enabledCount: { type: 'integer', required: true },
          profile: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              version: { type: 'integer', required: true },
              plugins: {
                type: 'array',
                required: true,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    name: { type: 'string', required: true },
                    version: { type: 'string', required: true },
                    enabled: { type: 'boolean', required: true },
                    config: { type: 'object', required: true, additionalProperties: true },
                  },
                },
              },
              settings: { type: 'object', required: true, additionalProperties: true },
            },
          },
          outputPath: { type: 'string', required: true },
          written: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `profile export v${value.version}: ${value.pluginCount} plugins (${value.enabledCount} enabled)${value.written ? ` -> ${value.outputPath}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => !args?.outPath,
    async execute(args) {
      const { value } = await loadProfile(args, 'input', 'inputPath', 'profile')
      const profile = exportProfile(value)
      const validation = validateProfile(profile)
      if (!validation.ok) {
        const first = validation.errors[0]
        throw new Error(`profile is invalid: ${first.path || 'profile'} ${first.message}`)
      }
      const outputPath = args?.outPath
        ? resolveMaybe(process.cwd(), args.outPath)
        : ''
      if (outputPath) await writeJson(outputPath, profile)
      return {
        version: profile.version,
        pluginCount: profile.plugins.length,
        enabledCount: profile.plugins.filter((plugin) => plugin.enabled).length,
        profile,
        outputPath,
        written: Boolean(outputPath),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Export profile', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'profile_import',
    description:
      'Diff an exported profile against a current profile and return added, removed, changed, conflict, and unchanged entries. Writes the merged profile to currentPath only when dryRun is false…',
    parameters: {
      exported: { type: 'object', additionalProperties: true, description: 'Inline exported profile.' },
      exportPath: { type: 'string', description: 'Exported profile JSON path; ignored when exported is set.' },
      current: { type: 'object', additionalProperties: true, description: 'Inline current profile.' },
      currentPath: { type: 'string', description: 'Current profile JSON path; ignored when current is set. Required to apply.' },
      dryRun: { type: 'boolean', description: 'When true (default), compute the plan without writing.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dryRun: { type: 'boolean', required: true },
          applied: { type: 'boolean', required: true },
          writtenPath: { type: 'string', required: true },
          added: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                version: { type: 'string', required: true },
                enabled: { type: 'boolean', required: true },
                config: { type: 'object', required: true, additionalProperties: true },
              },
            },
          },
          removed: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                version: { type: 'string', required: true },
                enabled: { type: 'boolean', required: true },
                config: { type: 'object', required: true, additionalProperties: true },
              },
            },
          },
          changed: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                changes: { type: 'array', required: true, items: { type: 'string' } },
                from: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    name: { type: 'string', required: true },
                    version: { type: 'string', required: true },
                    enabled: { type: 'boolean', required: true },
                    config: { type: 'object', required: true, additionalProperties: true },
                  },
                },
                to: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    name: { type: 'string', required: true },
                    version: { type: 'string', required: true },
                    enabled: { type: 'boolean', required: true },
                    config: { type: 'object', required: true, additionalProperties: true },
                  },
                },
              },
            },
          },
          conflict: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                name: { type: 'string', required: true },
                currentVersion: { type: 'string', required: true },
                importVersion: { type: 'string', required: true },
              },
            },
          },
          unchanged: { type: 'array', required: true, items: { type: 'string' } },
          settingsChanged: { type: 'boolean', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              added: { type: 'integer', required: true },
              removed: { type: 'integer', required: true },
              changed: { type: 'integer', required: true },
              conflict: { type: 'integer', required: true },
              unchanged: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `profile import ${value.applied ? 'applied' : 'plan'}: +${value.summary.added} -${value.summary.removed} ~${value.summary.changed} conflicts ${value.summary.conflict}${value.writtenPath ? ` -> ${value.writtenPath}` : ' (dry run)'}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun !== false,
    async execute(args) {
      const exported = await loadProfile(args, 'exported', 'exportPath', 'exported profile')
      const validation = validateProfile(exported.value)
      if (!validation.ok) {
        const first = validation.errors[0]
        throw new Error(`exported profile is invalid: ${first.path || 'profile'} ${first.message}`)
      }
      const current = await loadProfile(args, 'current', 'currentPath', 'current profile')
      const plan = importPlan(exported.value, current.value)
      const dryRun = args?.dryRun !== false
      let writtenPath = ''
      if (!dryRun) {
        if (!args?.currentPath) {
          throw new Error('currentPath is required when dryRun is false')
        }
        writtenPath = resolveMaybe(process.cwd(), args.currentPath)
        await writeJson(writtenPath, applyPlan(current.value, plan))
      }
      return {
        dryRun,
        applied: !dryRun,
        writtenPath,
        ...planOutput(plan),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Plan profile import${args?.dryRun === false ? '' : ' (dry run)'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'profile_check',
    description:
      'Validate a profile against the portable export format and return structured errors without modifying anything.',
    parameters: {
      input: { type: 'object', additionalProperties: true, description: 'Inline profile object to check.' },
      inputPath: { type: 'string', description: 'Profile JSON path; ignored when input is set.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          version: { type: 'integer', required: true },
          pluginCount: { type: 'integer', required: true },
          enabledCount: { type: 'integer', required: true },
          settingsKeys: { type: 'integer', required: true },
          errors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                path: { type: 'string', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.ok
          ? `profile check ok: ${value.pluginCount} plugins, ${value.settingsKeys} settings keys`
          : `profile check failed: ${value.errors.length} error(s), first at ${value.errors[0]?.path || 'profile'}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { value } = await loadProfile(args, 'input', 'inputPath', 'profile')
      const normalized = exportProfile(value)
      const validation = validateProfile(value)
      return {
        ok: validation.ok,
        version: normalized.version,
        pluginCount: normalized.plugins.length,
        enabledCount: normalized.plugins.filter((plugin) => plugin.enabled).length,
        settingsKeys: Object.keys(normalized.settings).length,
        errors: validation.errors,
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Check profile', kind: 'other' }),
  }))
}
