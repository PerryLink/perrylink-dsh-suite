import { defineTool } from '@deepseek-ai/dsh-tools'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'
import { planMaintenance, scoreAsset } from './lib/logic.js'

export const name = 'dsh-predictive-maintenance'
export const inject = ['tools']

async function loadAsset(args) {
  if (args?.asset && typeof args.asset === 'object' && !Array.isArray(args.asset)) return args.asset
  if (args?.assetPath) {
    const file = resolveMaybe(process.cwd(), args.assetPath)
    const asset = await readJson(file, null)
    if (!asset || typeof asset !== 'object' || Array.isArray(asset)) {
      throw new Error(`asset not found or not a JSON object: ${file}`)
    }
    return asset
  }
  throw new Error('asset or assetPath is required')
}

async function loadAssets(args) {
  if (Array.isArray(args?.assets)) return args.assets
  if (args?.assetsPath) {
    const file = resolveMaybe(process.cwd(), args.assetsPath)
    const assets = await readJson(file, null)
    if (!Array.isArray(assets)) throw new Error(`assets not found or not a JSON array: ${file}`)
    return assets
  }
  throw new Error('assets or assetsPath is required')
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'maintenance_score',
    description:
      'Score one asset from 0 to 100 for maintenance risk using runtime hours, cycles, temperature, vibration, and days since service. Returns the score, level, per-metric reasons, and missing…',
    parameters: {
      asset: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline asset: { id, runtimeHours, cycles, temperatureC, vibrationMm, lastServiceDays }.',
      },
      assetPath: {
        type: 'string',
        description: 'Path to a JSON asset object; ignored when asset is set.',
      },
      thresholds: {
        type: 'object',
        additionalProperties: true,
        description: 'Optional thresholds per metric: number (critical) or { warn, critical }.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          id: { type: 'string', required: true },
          score: { type: 'integer', required: true },
          level: { type: 'string', required: true },
          reasons: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                metric: { type: 'string', required: true },
                label: { type: 'string', required: true },
                value: { type: 'number', required: true },
                unit: { type: 'string', required: true },
                severity: { type: 'string', required: true },
                warn: { type: 'number', required: true },
                critical: { type: 'number', required: true },
                points: { type: 'number', required: true },
                message: { type: 'string', required: true },
              },
            },
          },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              scored: { type: 'integer', required: true },
              triggered: { type: 'integer', required: true },
              missing: { type: 'integer', required: true },
              weightedPoints: { type: 'number', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `maintenance ${value.id}: risk ${value.score}/100 (${value.level}), ${value.reasons.length} triggered, ${value.missing.length} metrics missing`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const asset = await loadAsset(args)
      return scoreAsset(asset, args?.thresholds)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Maintenance score: ${args.asset?.id ?? args.assetPath ?? 'asset'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'maintenance_plan',
    description:
      'Score and rank a list of assets into a maintenance plan for a day horizon. Returns due items with due bands, recommendations, and reasons, plus counts for deferred and monitor-only assets.',
    parameters: {
      assets: {
        type: 'array',
        items: { type: 'object', additionalProperties: true },
        description: 'Inline asset array; overrides assetsPath.',
      },
      assetsPath: {
        type: 'string',
        description: 'Path to a JSON array of assets; ignored when assets is set.',
      },
      horizonDays: {
        type: 'integer',
        description: 'Planning horizon in days; defaults to 30.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          horizonDays: { type: 'integer', required: true },
          items: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                score: { type: 'integer', required: true },
                level: { type: 'string', required: true },
                dueInDays: { type: 'integer', required: true },
                action: { type: 'string', required: true },
                topMetric: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
                recommendation: { type: 'string', required: true },
                reasons: {
                  type: 'array',
                  required: true,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      metric: { type: 'string', required: true },
                      label: { type: 'string', required: true },
                      value: { type: 'number', required: true },
                      unit: { type: 'string', required: true },
                      severity: { type: 'string', required: true },
                      warn: { type: 'number', required: true },
                      critical: { type: 'number', required: true },
                      points: { type: 'number', required: true },
                      message: { type: 'string', required: true },
                    },
                  },
                },
                missing: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          warnings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                index: { type: 'integer' },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              assets: { type: 'integer', required: true },
              scored: { type: 'integer', required: true },
              included: { type: 'integer', required: true },
              immediate: { type: 'integer', required: true },
              urgent: { type: 'integer', required: true },
              planned: { type: 'integer', required: true },
              watch: { type: 'integer', required: true },
              monitor: { type: 'integer', required: true },
              deferred: { type: 'integer', required: true },
              incomplete: { type: 'integer', required: true },
              horizonDays: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `maintenance plan (${value.horizonDays}d): ${value.items.length} due, ${value.summary.immediate} immediate, ${value.summary.deferred} deferred, ${value.summary.monitor} monitor-only`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const assets = await loadAssets(args)
      return planMaintenance(assets, { horizonDays: args?.horizonDays })
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Maintenance plan: ${args.assetsPath ?? 'inline'} / ${args.horizonDays ?? 30}d`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
