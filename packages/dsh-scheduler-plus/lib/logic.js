/**
 * Pure interval-job scheduling: dependencies, due selection, retries, and
 * dispatch tracking. No DSH imports, no filesystem access, no child processes,
 * so `node --test` runs without an installed Harness.
 */

const STATUSES = ['pending', 'ok', 'running', 'failed', 'done']

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function hash32(text) {
  let hash = 0x811c9dc5
  const input = String(text)
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function toMs(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime()
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function isoOrNull(value) {
  const ms = toMs(value)
  return ms === null ? null : new Date(ms).toISOString()
}

function messageOf(error) {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'job handler failed'
}

/** Compute the next ISO run time from `from`. Returns null for bad input. */
export function nextRun(job, from = new Date()) {
  const interval = Number(job?.intervalMinutes)
  const start = toMs(from)
  if (!Number.isFinite(interval) || interval <= 0 || start === null) return null
  return new Date(start + interval * 60000).toISOString()
}

/** Normalize one job, filling defaults. Returns null when command/interval are unusable. */
export function normalizeJob(input, now = new Date()) {
  if (!isObject(input)) return null
  const command = typeof input.command === 'string' ? input.command.trim() : ''
  const intervalMinutes = Number(input.intervalMinutes)
  if (!command || !Number.isFinite(intervalMinutes) || intervalMinutes <= 0) return null
  const id = typeof input.id === 'string' && input.id.trim()
    ? input.id.trim()
    : `job-${hash32(`${command}|${intervalMinutes}`)}`
  const dependsOn = [...new Set(
    (Array.isArray(input.dependsOn) ? input.dependsOn : [])
      .filter((value) => typeof value === 'string')
      .map((value) => value.trim())
      .filter((value) => value && value !== id),
  )]
  const retries = Number.isInteger(Number(input.retries)) && Number(input.retries) >= 0
    ? Number(input.retries)
    : 0
  const status = STATUSES.includes(input.status) ? input.status : 'pending'
  const failures = Number.isInteger(Number(input.failures)) && Number(input.failures) >= 0
    ? Number(input.failures)
    : 0
  return {
    id,
    intervalMinutes,
    command,
    dependsOn,
    retries,
    status,
    nextRun: isoOrNull(input.nextRun) ?? nextRun({ intervalMinutes }, now) ?? isoOrNull(now) ?? new Date().toISOString(),
    lastRun: isoOrNull(input.lastRun),
    failures,
  }
}

/** Return human-readable validation problems; an empty array means valid. */
export function jobIssues(input) {
  if (!isObject(input)) return ['job must be an object']
  const issues = []
  if (typeof input.command !== 'string' || input.command.trim() === '') issues.push('command is required')
  const interval = Number(input.intervalMinutes)
  if (!Number.isFinite(interval) || interval <= 0) issues.push('intervalMinutes must be a positive number')
  if (input.retries !== undefined) {
    const retries = Number(input.retries)
    if (!Number.isInteger(retries) || retries < 0) issues.push('retries must be a non-negative integer')
  }
  if (input.dependsOn !== undefined && !Array.isArray(input.dependsOn)) issues.push('dependsOn must be an array')
  if (Array.isArray(input.dependsOn) && input.dependsOn.some((value) => typeof value !== 'string')) {
    issues.push('dependsOn must contain only job ids')
  }
  return issues
}

/**
 * Append a normalized job. Replaces a job with the same id, ignores invalid
 * input, and never mutates the input array.
 */
export function addJob(jobs, job, now = new Date()) {
  const list = Array.isArray(jobs) ? jobs.slice() : []
  if (jobIssues(job).length > 0) return list
  const normalized = normalizeJob(job, now)
  if (!normalized) return list
  const index = list.findIndex((item) => item?.id === normalized.id)
  if (index >= 0) list[index] = normalized
  else list.push(normalized)
  return list
}

function isRunnable(job) {
  return isObject(job)
    && (job.status === 'pending' || job.status === 'ok')
    && Number.isFinite(Date.parse(job.nextRun))
}

/** Jobs that are due and runnable, soonest first. `failed`, `running`, and `done` are excluded. */
export function dueJobs(jobs, now = new Date()) {
  const at = toMs(now)
  if (at === null) return []
  return (Array.isArray(jobs) ? jobs : [])
    .filter((job) => isRunnable(job) && Date.parse(job.nextRun) <= at)
    .sort((a, b) => (Date.parse(a.nextRun) - Date.parse(b.nextRun))
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}

/** A dependency is satisfied only after it completed at least one run (`ok` or `done`). */
export function dependenciesSatisfied(job, jobs) {
  const list = Array.isArray(jobs) ? jobs : []
  const blockers = (Array.isArray(job?.dependsOn) ? job.dependsOn : []).filter((id) => {
    const dependency = list.find((item) => item?.id === id)
    return !dependency || (dependency.status !== 'ok' && dependency.status !== 'done')
  })
  return { ok: blockers.length === 0, blockers }
}

function settleJob(job, outcome, now, error) {
  const at = isoOrNull(now) ?? new Date().toISOString()
  if (outcome === 'ok') {
    return {
      ...job,
      status: 'ok',
      lastRun: at,
      lastStatus: 'ok',
      failures: 0,
      lastError: null,
      nextRun: nextRun(job, at) ?? job.nextRun,
    }
  }
  const failures = (Number(job.failures) || 0) + 1
  const retry = failures <= (Number(job.retries) || 0)
  return {
    ...job,
    status: retry ? 'pending' : 'failed',
    lastRun: at,
    lastStatus: 'error',
    failures,
    lastError: messageOf(error),
    nextRun: retry ? at : job.nextRun,
  }
}

/** Record the outcome of a dispatched job. Unknown ids return `job: null`. */
export function recordResult(jobs, id, outcome, now = new Date(), error) {
  const list = Array.isArray(jobs) ? jobs.map((job) => (isObject(job) ? { ...job } : job)) : []
  const index = list.findIndex((job) => job?.id === id)
  if (index < 0) return { jobs: list, job: null }
  const updated = settleJob(list[index], outcome === 'ok' ? 'ok' : 'failed', now, error)
  list[index] = updated
  return { jobs: list, job: updated }
}

/**
 * Run due jobs with an async handler. Dependencies must be `ok`/`done`;
 * otherwise the job is reported in `skipped` and left untouched. A handler
 * throw consumes one retry, and the job becomes `failed` when exhausted.
 */
export async function runDue(jobs, handler, now = new Date()) {
  const list = Array.isArray(jobs) ? jobs.map((job) => (isObject(job) ? { ...job } : job)) : []
  const ran = []
  const skipped = []
  const failed = []
  for (const candidate of dueJobs(list, now)) {
    const index = list.findIndex((job) => job?.id === candidate.id)
    if (index < 0) continue
    const job = list[index]
    if (!isRunnable(job)) continue
    const gate = dependenciesSatisfied(job, list)
    if (!gate.ok) {
      skipped.push({ id: job.id, reason: 'dependency', blockers: gate.blockers })
      continue
    }
    try {
      if (typeof handler === 'function') await handler({ ...job }, now)
      list[index] = settleJob(job, 'ok', now)
      ran.push({ id: job.id })
    } catch (error) {
      const updated = settleJob(job, 'failed', now, error)
      list[index] = updated
      failed.push({
        id: job.id,
        error: messageOf(error),
        retrying: updated.status === 'pending',
        failures: updated.failures,
      })
    }
  }
  return { jobs: list, ran, skipped, failed }
}

/**
 * Mark due jobs (or one explicit id) as `running` and return their commands.
 * This is the first phase of the agent-facing two-phase run.
 */
export function claimDue(jobs, now = new Date(), options = {}) {
  const list = Array.isArray(jobs) ? jobs.map((job) => (isObject(job) ? { ...job } : job)) : []
  const opts = isObject(options) ? options : {}
  const at = isoOrNull(now) ?? new Date().toISOString()
  const candidates = typeof opts.id === 'string' && opts.id
    ? list.filter((job) => job?.id === opts.id)
    : dueJobs(list, at)
  const dispatched = []
  const skipped = []
  for (const candidate of candidates) {
    const index = list.findIndex((job) => job?.id === candidate.id)
    if (index < 0) continue
    const job = list[index]
    if (job.status === 'running') {
      skipped.push({ id: job.id, reason: 'running', blockers: [] })
      continue
    }
    if (job.status === 'done') {
      skipped.push({ id: job.id, reason: 'done', blockers: [] })
      continue
    }
    const gate = dependenciesSatisfied(job, list)
    if (!gate.ok) {
      skipped.push({ id: job.id, reason: 'dependency', blockers: gate.blockers })
      continue
    }
    list[index] = { ...job, status: 'running', lastRun: at, lastStatus: 'running' }
    dispatched.push({ id: job.id, command: job.command, intervalMinutes: job.intervalMinutes })
  }
  return { jobs: list, dispatched, skipped }
}

/** Decorate jobs for `job_list`: due flag, blockers, and dependency state. */
export function summarizeJobs(jobs, now = new Date()) {
  const list = Array.isArray(jobs) ? jobs : []
  const due = new Set(dueJobs(list, now).map((job) => job.id))
  return list.filter(isObject).map((job) => {
    const gate = dependenciesSatisfied(job, list)
    return { ...job, due: due.has(job.id), blockedBy: gate.blockers }
  })
}
