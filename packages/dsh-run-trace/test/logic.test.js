import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CATEGORIES,
  classify,
  failures,
  parseTraceText,
  summarize,
} from '../lib/logic.js'

test('summarize aggregates counts, duration, tokens, and status buckets', () => {
  const summary = summarize([
    { ts: 't1', type: 'tool', tool: 'bash', status: 'ok', durationMs: 100, tokensIn: 10, tokensOut: 5 },
    { ts: 't2', type: 'tool', tool: 'bash', status: 'error', durationMs: 50, tokensIn: 2, tokensOut: 1, error: 'timeout' },
    { ts: 't3', type: 'model', tool: '', status: 'ok', durationMs: 25, tokensIn: 7, tokensOut: 3 },
    { ts: 't4', type: 'tool', tool: 'read', status: 'ok', durationMs: 5 },
  ])
  assert.equal(summary.total, 4)
  assert.equal(summary.durationMs, 180)
  assert.equal(summary.tokensIn, 19)
  assert.equal(summary.tokensOut, 9)
  assert.equal(summary.toolCalls, 3)
  assert.equal(summary.failures, 1)
  assert.deepEqual(summary.byStatus, { ok: 3, error: 1, other: 0 })
  assert.equal(summary.malformed, 0)
})

test('summarize tolerates malformed entries and coerces numeric strings', () => {
  const summary = summarize([
    null,
    'not an event',
    { malformed: true, raw: '{bad json' },
    { status: 'ok', durationMs: '12.5', tokensIn: '3', tokensOut: -4 },
  ])
  assert.equal(summary.total, 4)
  assert.equal(summary.malformed, 3)
  assert.equal(summary.durationMs, 12.5)
  assert.equal(summary.tokensIn, 3)
  assert.equal(summary.tokensOut, 0)
  assert.deepEqual(summary.byStatus, { ok: 1, error: 0, other: 0 })
})

test('summarize treats a non-array as empty and infers error status from an error field', () => {
  const empty = summarize(null)
  assert.equal(empty.total, 0)
  assert.deepEqual(empty.slowestTools, [])

  const summary = summarize([{ type: 'tool', tool: 'grep', error: 'ENOENT' }])
  assert.equal(summary.failures, 1)
  assert.equal(summary.byStatus.error, 1)
})

test('slowestTools groups by tool, sorts by duration, and caps at five', () => {
  const events = []
  for (let index = 0; index < 7; index += 1) {
    events.push({ type: 'tool', tool: `tool-${index}`, status: 'ok', durationMs: (index + 1) * 10 })
  }
  events.push({ type: 'tool', tool: 'tool-6', status: 'error', durationMs: 5 })
  const summary = summarize(events)
  assert.equal(summary.slowestTools.length, 5)
  assert.equal(summary.slowestTools[0].tool, 'tool-6')
  assert.equal(summary.slowestTools[0].calls, 2)
  assert.equal(summary.slowestTools[0].durationMs, 75)
  assert.equal(summary.slowestTools[0].failures, 1)
})

test('classify recognizes the six categories from error text', () => {
  assert.equal(classify({ status: 'error', error: 'connect ETIMEDOUT 10.0.0.1:443' }), 'timeout')
  assert.equal(classify({ status: 'error', error: '403 Forbidden: access denied' }), 'permission')
  assert.equal(classify({ status: 'error', error: 'maximum context length exceeded' }), 'context')
  assert.equal(classify({ status: 'error', error: 'model overloaded: rate limit 429' }), 'model')
  assert.equal(classify({ status: 'error', error: 'command failed with exit code 1' }), 'tool')
  assert.equal(classify({ status: 'error', error: 'network unreachable' }), 'unknown')
  assert.equal(classify(null), 'unknown')
})

test('classify prefers specific causes over generic tool wording', () => {
  assert.equal(classify({ type: 'tool', error: 'tool permission denied' }), 'permission')
  assert.equal(classify({ type: 'model', error: 'model context window exceeded' }), 'context')
  assert.equal(classify({ category: 'timeout', error: 'permission denied' }), 'timeout')
  assert.equal(classify('request timed out'), 'timeout')
})

test('failures returns only failed events with categories and counts', () => {
  const report = failures([
    { ts: 'a', type: 'tool', tool: 'bash', status: 'ok', durationMs: 3 },
    { ts: 'b', type: 'tool', tool: 'bash', status: 'error', error: 'timed out', durationMs: 10 },
    null,
    { ts: 'c', type: 'model', status: 'error', error: 'rate limit', durationMs: 2 },
    { ts: 'd', type: 'tool', tool: 'read', status: 'error', error: 'permission denied' },
  ])
  assert.equal(report.total, 3)
  assert.equal(report.byCategory.timeout, 1)
  assert.equal(report.byCategory.model, 1)
  assert.equal(report.byCategory.permission, 1)
  assert.equal(report.items.length, 3)
  assert.equal(report.items[0].tool, 'bash')
  assert.equal(report.items[0].category, 'timeout')
  assert.deepEqual(Object.keys(report.byCategory), [...CATEGORIES])
})

test('parseTraceText accepts arrays, wrapped events, single events, and JSONL', () => {
  assert.deepEqual(parseTraceText('[{"status":"ok"}]'), [{ status: 'ok' }])
  assert.deepEqual(parseTraceText('{"events":[{"status":"ok"}]}'), [{ status: 'ok' }])
  assert.deepEqual(parseTraceText('{"status":"error","error":"boom"}'), [{ status: 'error', error: 'boom' }])
  const parsed = parseTraceText('{"status":"ok"}\nnot-json\n{"status":"error"}')
  assert.equal(parsed.length, 3)
  assert.equal(parsed[1], null)
  assert.deepEqual(parsed[2], { status: 'error' })
  assert.deepEqual(parseTraceText('  '), [])
})
