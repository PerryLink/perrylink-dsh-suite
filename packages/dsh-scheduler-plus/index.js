import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  addJob,
  claimDue,
  dueJobs,
  jobIssues,
  normalizeJob,
  recordResult,
  summarizeJobs,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-scheduler-plus'
export const inject = ['tools']

const DEFAULT_STATE_PATH = '.dsh-jobs/jobs.json'

function stateFile(args) {
  return resolveMaybe(process.cwd(), args?.path ?? DEFAULT_STATE_PATH)
}

async function readJobs(file) {
  const raw = await readJson(file, null)
  const jobs = Array.isArray(raw) ? raw : Array.isArray(raw?.jobs) ? raw.jobs : []
  return jobs.filter((job) => job && typeof job === 'object' && !Array.isArray(job))
}

async function writeJobs(file, jobs) {
  await writeJson(file, { version: 1, jobs })
}

function jobSummary(job) {
  return {
    id: job.id,
    intervalMinutes: job.intervalMinutes,
    command: job.command,
    dependsOn: job.dependsOn,
    retries: job.retries,
    status: job.status,
    nextRun: job.nextRun,
    lastRun: job.lastRun ?? null,
    lastStatus: job.lastStatus ?? null,
    failures: job.failures ?? 0,
    due: job.due === true,
    blockedBy: Array.isArray(job.blockedBy) ? job.blockedBy : [],
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'job_add',
    description:
      'Add an interval job to the local ledger. Jobs can depend on other job ids; duplicates by id are rejected. This layers on the official schedule tool and does not replace it.',
    parameters: {
      intervalMinutes: { type: 'number', required: true, description: 'Run interval in minutes; must be positive.' },
      command: { type: 'string', required: true, description: 'Command or instruction to dispatch when the job is due.' },
      id: { type: 'string', description: 'Explicit job id; defaults to a command-derived id.' },
      dependsOn: { type: 'array', items: { type: 'string' }, description: 'Job ids that must have completed at least once.' },
      retries: { type: 'integer', description: 'Automatic retries after a failed dispatch; defaults to 0.' },
      path: { type: 'string', description: 'Job ledger path; defaults to .dsh-jobs/jobs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          job: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              intervalMinutes: { type: 'number', required: true },
              command: { type: 'string', required: true },
              dependsOn: { type: 'array', required: true, items: { type: 'string' } },
              retries: { type: 'integer', required: true },
              status: { type: 'string', required: true },
              nextRun: { type: 'string', required: true },
              lastRun: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
              failures: { type: 'integer', required: true },
            },
          },
          total: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `job ${value.job.id}: every ${value.job.intervalMinutes}m, next ${value.job.nextRun} (${value.total} jobs)`,
      }],
    },
    async execute(args) {
      const issues = jobIssues(args)
      if (issues.length > 0) throw new Error(`invalid job: ${issues.join('; ')}`)
      const now = new Date().toISOString()
      const job = normalizeJob(args, now)
      if (!job) throw new Error('invalid job: command and intervalMinutes are required')
      const file = stateFile(args)
      const jobs = await readJobs(file)
      if (jobs.some((item) => item.id === job.id)) throw new Error(`job already exists: ${job.id}`)
      const next = addJob(jobs, job, now)
      await writeJobs(file, next)
      return { job, total: next.length }
    },
    presentCall: (args) => ({ card: 'generic', title: `Add job: ${args?.id ?? args?.command ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'job_list',
    description:
      'List jobs with due flags, dependency blockers, retry budget, and last-run state. Optionally filter by status.',
    parameters: {
      status: { type: 'string', enum: ['pending', 'ok', 'running', 'failed', 'done'], description: 'Only jobs with this status.' },
      limit: { type: 'integer', description: 'Maximum jobs returned; defaults to 50.' },
      path: { type: 'string', description: 'Job ledger path; defaults to .dsh-jobs/jobs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          total: { type: 'integer', required: true },
          due: { type: 'integer', required: true },
          running: { type: 'integer', required: true },
          failed: { type: 'integer', required: true },
          jobs: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                intervalMinutes: { type: 'number', required: true },
                command: { type: 'string', required: true },
                dependsOn: { type: 'array', required: true, items: { type: 'string' } },
                retries: { type: 'integer', required: true },
                status: { type: 'string', required: true },
                nextRun: { type: 'string', required: true },
                lastRun: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
                lastStatus: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
                failures: { type: 'integer', required: true },
                due: { type: 'boolean', required: true },
                blockedBy: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `jobs: ${value.total} total, ${value.due} due, ${value.running} running, ${value.failed} failed`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const jobs = await readJobs(stateFile(args))
      const now = new Date().toISOString()
      const decorated = summarizeJobs(jobs, now)
        .slice()
        .sort((a, b) => (Date.parse(a.nextRun) || 0) - (Date.parse(b.nextRun) || 0))
      const filtered = args?.status ? decorated.filter((job) => job.status === args.status) : decorated
      const limit = Math.max(1, Math.min(500, Number(args?.limit) || 50))
      return {
        total: jobs.length,
        due: decorated.filter((job) => job.due).length,
        running: decorated.filter((job) => job.status === 'running').length,
        failed: decorated.filter((job) => job.status === 'failed').length,
        jobs: filtered.slice(0, limit).map(jobSummary),
      }
    },
    presentCall: () => ({ card: 'generic', title: 'List scheduled jobs', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'job_run',
    description:
      'Select due jobs (or one job by id) respecting dependencies, return their commands, and mark them running. Call again with id and result to record the outcome and schedule the next run.',
    parameters: {
      id: { type: 'string', description: 'Run one job by id instead of all due jobs.' },
      result: { type: 'string', enum: ['ok', 'failed'], description: 'Record the outcome of a previously dispatched job.' },
      error: { type: 'string', description: 'Failure message when result is failed.' },
      dryRun: { type: 'boolean', description: 'Compute without writing the ledger.' },
      path: { type: 'string', description: 'Job ledger path; defaults to .dsh-jobs/jobs.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          mode: { type: 'string', required: true, enum: ['dispatch', 'preview', 'record'] },
          dispatched: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                command: { type: 'string', required: true },
                intervalMinutes: { type: 'number', required: true },
              },
            },
          },
          skipped: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                reason: { type: 'string', required: true },
                blockers: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          job: { type: 'object', additionalProperties: true },
          remainingDue: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.mode === 'record'
          ? `job ${value.job?.id ?? ''} recorded as ${value.job?.status ?? 'unknown'}; ${value.remainingDue} due`
          : `job ${value.mode}: ${value.dispatched.length} dispatched, ${value.skipped.length} skipped, ${value.remainingDue} due`,
      }],
    },
    isConcurrencySafe: (args) => args?.dryRun === true,
    async execute(args) {
      const file = stateFile(args)
      const jobs = await readJobs(file)
      const now = new Date().toISOString()
      const id = typeof args?.id === 'string' && args.id.trim() ? args.id.trim() : ''
      const dryRun = args?.dryRun === true

      if (args?.result) {
        if (!id) throw new Error('id is required when result is set')
        if (!jobs.some((job) => job.id === id)) throw new Error(`job not found: ${id}`)
        const { jobs: next, job } = recordResult(jobs, id, args.result, now, args?.error)
        if (!dryRun) await writeJobs(file, next)
        return {
          mode: 'record',
          dispatched: [],
          skipped: [],
          ...(job ? { job } : {}),
          remainingDue: dueJobs(next, now).length,
        }
      }

      if (id && !jobs.some((job) => job.id === id)) throw new Error(`job not found: ${id}`)
      const { jobs: next, dispatched, skipped } = claimDue(jobs, now, { id: id || undefined })
      if (!dryRun) await writeJobs(file, next)
      return {
        mode: dryRun ? 'preview' : 'dispatch',
        dispatched,
        skipped,
        remainingDue: dueJobs(next, now).length,
      }
    },
    presentCall: () => ({ card: 'generic', title: 'Run due jobs', kind: 'other' }),
  }))
}
