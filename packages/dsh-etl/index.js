import { defineTool } from '@deepseek-ai/dsh-tools'
import { lineage, planPipeline, runPipeline } from './lib/logic.js'
import { appendJsonl, nowIso, readJson, resolveMaybe, sha256, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-etl'
export const inject = ['tools']

const DEFAULT_PIPELINES_PATH = '.dsh-etl/pipelines.json'
const DEFAULT_RUNS_PATH = '.dsh-etl/runs.jsonl'

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

async function loadPipeline(args) {
  const pipelineId = args?.pipelineId === undefined ? '' : String(args.pipelineId)
  if (args?.pipeline !== undefined) {
    return { pipeline: args.pipeline, pipelineId, source: 'inline' }
  }
  const file = resolveMaybe(process.cwd(), args?.pipelinePath ?? DEFAULT_PIPELINES_PATH)
  const document = await readJson(file, null)
  if (document === null) throw new Error(`pipeline file not found: ${file}`)
  if (pipelineId) {
    const candidate = isPlainObject(document.pipelines) && Object.hasOwn(document.pipelines, pipelineId)
      ? document.pipelines[pipelineId]
      : Object.hasOwn(document, pipelineId) ? document[pipelineId] : null
    if (!isPlainObject(candidate)) throw new Error(`pipeline not found: ${pipelineId} (${file})`)
    return { pipeline: candidate, pipelineId, source: file }
  }
  if (Array.isArray(document.steps)) return { pipeline: document, pipelineId: '', source: file }
  if (isPlainObject(document.pipelines)) {
    const ids = Object.keys(document.pipelines)
    if (ids.length === 1) return { pipeline: document.pipelines[ids[0]], pipelineId: ids[0], source: file }
    if (ids.length > 1) throw new Error(`pipeline file contains ${ids.length} pipelines; provide pipelineId`)
  }
  const named = Object.entries(document).filter(([, value]) => isPlainObject(value) && Array.isArray(value.steps))
  if (named.length === 1) return { pipeline: named[0][1], pipelineId: named[0][0], source: file }
  if (named.length > 1) throw new Error(`pipeline file contains ${named.length} pipelines; provide pipelineId`)
  return { pipeline: document, pipelineId: '', source: file }
}

const PLAN_PARAMETERS = {
  pipelinePath: { type: 'string', description: 'Pipeline JSON path; defaults to .dsh-etl/pipelines.json.' },
  pipelineId: { type: 'string', description: 'Named pipeline in the file; optional when the file holds one pipeline.' },
  pipeline: { type: 'object', additionalProperties: true, description: 'Inline pipeline; overrides pipelinePath.' },
}

const PLAN_OUTPUT = {
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      pipelineId: { type: 'string', required: true },
      source: { type: 'string', required: true },
      ok: { type: 'boolean', required: true },
      order: { type: 'array', required: true, items: { type: 'string' } },
      steps: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            id: { type: 'string', required: true },
            type: { type: 'string', required: true, enum: ['extract', 'transform', 'load'] },
            input: { type: 'string', required: true },
            output: { type: 'string', required: true },
            dependsOn: { type: 'array', required: true, items: { type: 'string' } },
          },
        },
      },
      errors: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            code: { type: 'string', required: true },
            message: { type: 'string', required: true },
            step: { type: 'string' },
            dependency: { type: 'string' },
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
            step: { type: 'string' },
          },
        },
      },
      cycles: { type: 'array', required: true, items: { type: 'array', items: { type: 'string' } } },
      blocked: { type: 'array', required: true, items: { type: 'string' } },
      summary: {
        type: 'object',
        required: true,
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          planned: { type: 'integer', required: true },
          blocked: { type: 'integer', required: true },
          errors: { type: 'integer', required: true },
          warnings: { type: 'integer', required: true },
        },
      },
    },
  },
  render: (_args, value) => [{
    type: 'text',
    text: `etl plan ${value.ok ? 'ok' : 'not runnable'}: ${value.summary.planned}/${value.summary.total} planned, ${value.summary.blocked} blocked, ${value.summary.errors} error(s)${value.cycles.length ? `, ${value.cycles.length} cycle(s)` : ''}`,
  }],
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'etl_plan',
    description:
      'Topologically order an ETL pipeline, detect cycles, duplicate ids, invalid step types, and missing dependencies. Returns the runnable order and structural problems.',
    parameters: PLAN_PARAMETERS,
    output: PLAN_OUTPUT,
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadPipeline(args)
      const plan = planPipeline(loaded.pipeline)
      return { pipelineId: loaded.pipelineId, source: loaded.source, ...plan }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Plan ETL pipeline: ${args.pipelineId ?? args.pipelinePath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'etl_run',
    description:
      'Walk a planned ETL pipeline and record a status per step, appending one run entry to the JSONL ledger. Returns run id, order, per-step status, and a summary.',
    parameters: {
      ...PLAN_PARAMETERS,
      runsPath: { type: 'string', description: 'Run ledger JSONL path; defaults to .dsh-etl/runs.jsonl.' },
      dryRun: { type: 'boolean', description: 'When true, do not append a ledger entry.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pipelineId: { type: 'string', required: true },
          source: { type: 'string', required: true },
          runId: { type: 'string', required: true },
          ok: { type: 'boolean', required: true },
          order: { type: 'array', required: true, items: { type: 'string' } },
          steps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                type: { type: 'string', required: true, enum: ['extract', 'transform', 'load'] },
                input: { type: 'string', required: true },
                output: { type: 'string', required: true },
                status: { type: 'string', required: true, enum: ['succeeded', 'failed', 'blocked'] },
                error: { type: 'string' },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              total: { type: 'integer', required: true },
              succeeded: { type: 'integer', required: true },
              failed: { type: 'integer', required: true },
              blocked: { type: 'integer', required: true },
            },
          },
          ledgerPath: { type: 'string', required: true },
          recorded: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `etl run ${value.runId}: ${value.summary.succeeded} succeeded, ${value.summary.failed} failed, ${value.summary.blocked} blocked${value.recorded ? ' (ledger updated)' : ' (dry run)'}`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const loaded = await loadPipeline(args)
      const run = await runPipeline(loaded.pipeline)
      const ledgerPath = resolveMaybe(process.cwd(), args?.runsPath ?? DEFAULT_RUNS_PATH)
      const recorded = args?.dryRun !== true
      const runId = sha256(`${nowIso()}|${loaded.pipelineId}|${JSON.stringify(loaded.pipeline)}`).slice(0, 16)
      if (recorded) {
        await appendJsonl(ledgerPath, {
          runId,
          ts: nowIso(),
          pipelineId: loaded.pipelineId,
          source: loaded.source,
          ok: run.ok,
          order: run.order,
          steps: run.steps,
          summary: run.summary,
        })
      }
      return {
        pipelineId: loaded.pipelineId,
        source: loaded.source,
        runId,
        ok: run.ok,
        order: run.order,
        steps: run.steps,
        summary: run.summary,
        ledgerPath,
        recorded,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Run ETL pipeline: ${args.pipelineId ?? args.pipelinePath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'etl_lineage',
    description:
      'Return ETL lineage as pipeline nodes plus dependency edges and inferred output-to-input data edges, with edge counts.',
    parameters: PLAN_PARAMETERS,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pipelineId: { type: 'string', required: true },
          source: { type: 'string', required: true },
          nodes: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                type: { type: 'string', required: true, enum: ['extract', 'transform', 'load'] },
                input: { type: 'string', required: true },
                output: { type: 'string', required: true },
                dependsOn: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          edges: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                from: { type: 'string', required: true },
                to: { type: 'string', required: true },
                kind: { type: 'string', required: true, enum: ['dependency', 'data'] },
                artifact: { type: 'string', required: true },
              },
            },
          },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              nodes: { type: 'integer', required: true },
              edges: { type: 'integer', required: true },
              dependencyEdges: { type: 'integer', required: true },
              dataEdges: { type: 'integer', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `etl lineage: ${value.summary.nodes} nodes, ${value.summary.edges} edges (${value.summary.dependencyEdges} dependency, ${value.summary.dataEdges} data)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const loaded = await loadPipeline(args)
      return { pipelineId: loaded.pipelineId, source: loaded.source, ...lineage(loaded.pipeline) }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `ETL lineage: ${args.pipelineId ?? args.pipelinePath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
