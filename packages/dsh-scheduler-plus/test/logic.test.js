import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addJob,
  claimDue,
  dueJobs,
  jobIssues,
  nextRun,
  normalizeJob,
  recordResult,
  runDue,
  summarizeJobs,
} from '../lib/logic.js'

const now = '2025-01-01T00:00:00.000Z'

function job(overrides = {}) {
  return normalizeJob({ command: 'refresh data', intervalMinutes: 60, ...overrides }, now)
}

test('normalizeJob fills defaults and schedules the first run', () => {
  const normalized = job({ id: 'job-x', dependsOn: ['a', 'a', 'job-x'], retries: 2 })
  assert.equal(normalized.intervalMinutes, 60)
  assert.equal(normalized.command, 'refresh data')
  assert.equal(normalized.status, 'pending')
  assert.equal(normalized.nextRun, '2025-01-01T01:00:00.000Z')
  assert.equal(normalized.retries, 2)
  assert.equal(normalized.lastRun, null)
  assert.deepEqual(normalized.dependsOn, ['a'])
})

test('jobIssues rejects bad intervals, missing commands, and bad retries', () => {
  assert.deepEqual(jobIssues({ command: 'x', intervalMinutes: 5 }), [])
  assert.ok(jobIssues({ intervalMinutes: 5 }).includes('command is required'))
  assert.ok(jobIssues({ command: 'x', intervalMinutes: 0 }).some((issue) => issue.includes('intervalMinutes')))
  assert.ok(jobIssues({ command: 'x', intervalMinutes: 5, retries: -1 }).some((issue) => issue.includes('retries')))
  assert.ok(jobIssues({ command: 'x', intervalMinutes: 5, dependsOn: 'a' }).some((issue) => issue.includes('dependsOn')))
})

test('addJob appends, replaces duplicate ids, and ignores invalid jobs', () => {
  const first = addJob([], { id: 'a', command: 'one', intervalMinutes: 30 }, now)
  assert.equal(first.length, 1)
  const replaced = addJob(first, { id: 'a', command: 'one v2', intervalMinutes: 45 }, now)
  assert.equal(replaced.length, 1)
  assert.equal(replaced[0].command, 'one v2')
  assert.equal(replaced[0].intervalMinutes, 45)
  assert.equal(addJob(first, { id: 'b', command: '', intervalMinutes: 10 }, now).length, 1)
  assert.equal(addJob(first, null, now).length, 1)
})

test('nextRun adds the interval and rejects bad input', () => {
  assert.equal(nextRun({ intervalMinutes: 90 }, now), '2025-01-01T01:30:00.000Z')
  assert.equal(nextRun({ intervalMinutes: 0 }, now), null)
  assert.equal(nextRun({ intervalMinutes: 5 }, 'not a date'), null)
})

test('dueJobs includes only due runnable jobs, soonest first', () => {
  const jobs = [
    job({ id: 'late', nextRun: '2025-01-01T02:00:00.000Z' }),
    job({ id: 'due-b', nextRun: '2025-01-01T00:30:00.000Z' }),
    job({ id: 'due-a', nextRun: '2025-01-01T00:30:00.000Z' }),
    job({ id: 'failed', status: 'failed', nextRun: '2025-01-01T00:00:00.000Z' }),
    job({ id: 'running', status: 'running', nextRun: '2025-01-01T00:00:00.000Z' }),
  ]
  assert.deepEqual(dueJobs(jobs, '2025-01-01T01:00:00.000Z').map((item) => item.id), ['due-a', 'due-b'])
})

test('runDue runs due jobs and advances nextRun', async () => {
  const jobs = [job({ id: 'a', nextRun: '2025-01-01T00:00:00.000Z' })]
  const seen = []
  const result = await runDue(jobs, async (item) => { seen.push(item.id) }, '2025-01-01T01:00:00.000Z')
  assert.deepEqual(seen, ['a'])
  assert.deepEqual(result.ran, [{ id: 'a' }])
  assert.equal(result.jobs[0].status, 'ok')
  assert.equal(result.jobs[0].nextRun, '2025-01-01T02:00:00.000Z')
  assert.equal(jobs[0].status, 'pending')
})

test('runDue skips a job whose dependency has not completed', async () => {
  const jobs = [
    job({ id: 'a', nextRun: '2025-01-01T02:00:00.000Z' }),
    job({ id: 'b', dependsOn: ['a'], nextRun: '2025-01-01T01:00:00.000Z' }),
  ]
  const result = await runDue(jobs, async () => {}, '2025-01-01T01:00:00.000Z')
  assert.deepEqual(result.skipped, [{ id: 'b', reason: 'dependency', blockers: ['a'] }])
  assert.equal(result.jobs[1].status, 'pending')
})

test('runDue can satisfy a dependency and then run the dependent in one pass', async () => {
  const jobs = [
    job({ id: 'a', nextRun: '2025-01-01T00:00:00.000Z' }),
    job({ id: 'b', dependsOn: ['a'], nextRun: '2025-01-01T00:00:01.000Z' }),
  ]
  const result = await runDue(jobs, async () => {}, '2025-01-01T01:00:00.000Z')
  assert.deepEqual(result.ran.map((item) => item.id), ['a', 'b'])
  assert.equal(result.jobs[0].status, 'ok')
  assert.equal(result.jobs[1].status, 'ok')
})

test('runDue retries failures and marks the job failed when the budget is spent', async () => {
  const jobs = [job({ id: 'a', retries: 1, nextRun: '2025-01-01T00:00:00.000Z' })]
  const first = await runDue(jobs, async () => { throw new Error('boom') }, '2025-01-01T01:00:00.000Z')
  assert.equal(first.failed[0].retrying, true)
  assert.equal(first.jobs[0].status, 'pending')
  assert.equal(first.jobs[0].failures, 1)
  assert.equal(first.jobs[0].lastError, 'boom')
  const second = await runDue(first.jobs, async () => { throw new Error('again') }, '2025-01-01T01:00:00.000Z')
  assert.equal(second.failed[0].retrying, false)
  assert.equal(second.jobs[0].status, 'failed')
  assert.equal(second.jobs[0].failures, 2)
  assert.equal(dueJobs(second.jobs, '2025-01-01T03:00:00.000Z').length, 0)
})

test('claimDue marks jobs running and recordResult advances or reschedules them', () => {
  const jobs = [job({ id: 'a', nextRun: '2025-01-01T00:00:00.000Z' })]
  const claimed = claimDue(jobs, '2025-01-01T01:00:00.000Z')
  assert.deepEqual(claimed.dispatched, [{ id: 'a', command: 'refresh data', intervalMinutes: 60 }])
  assert.equal(claimed.jobs[0].status, 'running')
  const recorded = recordResult(claimed.jobs, 'a', 'ok', '2025-01-01T01:00:00.000Z')
  assert.equal(recorded.job.status, 'ok')
  assert.equal(recorded.job.nextRun, '2025-01-01T02:00:00.000Z')
  assert.equal(recordResult(claimed.jobs, 'missing', 'ok').job, null)
})

test('claimDue skips running jobs and reports dependency blockers', () => {
  const jobs = [
    job({ id: 'a', status: 'running', nextRun: '2025-01-01T00:00:00.000Z' }),
    job({ id: 'c', dependsOn: ['a'], nextRun: '2025-01-01T00:00:00.000Z' }),
  ]
  const explicit = claimDue(jobs, '2025-01-01T01:00:00.000Z', { id: 'a' })
  assert.deepEqual(explicit.dispatched, [])
  assert.deepEqual(explicit.skipped.map((item) => item.reason), ['running'])
  const due = claimDue(jobs, '2025-01-01T01:00:00.000Z')
  assert.deepEqual(due.dispatched, [])
  assert.deepEqual(due.skipped.map((item) => item.reason), ['dependency'])
})

test('summarizeJobs decorates jobs with due and blockedBy', () => {
  const jobs = [
    job({ id: 'a', nextRun: '2025-01-01T00:00:00.000Z' }),
    job({ id: 'b', dependsOn: ['a'], nextRun: '2025-01-01T01:00:00.000Z' }),
  ]
  const summary = summarizeJobs(jobs, '2025-01-01T01:00:00.000Z')
  assert.equal(summary[0].due, true)
  assert.deepEqual(summary[0].blockedBy, [])
  assert.equal(summary[1].due, true)
  assert.deepEqual(summary[1].blockedBy, ['a'])
})
