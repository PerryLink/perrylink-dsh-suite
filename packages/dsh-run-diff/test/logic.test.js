import test from 'node:test'
import assert from 'node:assert/strict'
import { diffRuns, eventList, parseTraceText, summarizeRun } from '../lib/logic.js'

const traceA = [
  { ts: '2026-01-01T00:00:00Z', type: 'tool_call', tool: 'read_file', status: 'ok', durationMs: 100, tokensIn: 10, tokensOut: 5 },
  { ts: '2026-01-01T00:00:01Z', type: 'tool_call', tool: 'read_file', status: 'ok', durationMs: 120, tokensIn: 10, tokensOut: 5 },
  { ts: '2026-01-01T00:00:02Z', type: 'tool_call', tool: 'grep', status: 'error', durationMs: 30, error: 'not found' },
  { ts: '2026-01-01T00:00:03Z', type: 'model', status: 'ok', durationMs: 1000, tokensIn: 100, tokensOut: 40 },
  { ts: '2026-01-01T00:00:04Z', type: 'tool_call', tool: 'bash', status: 'ok', durationMs: 5 },
]

const traceB = [
  { ts: '2026-01-02T00:00:00Z', type: 'tool_call', tool: 'read_file', status: 'ok', durationMs: 80, tokensIn: 10, tokensOut: 5 },
  { ts: '2026-01-02T00:00:01Z', type: 'tool_call', tool: 'read_file', status: 'ok', durationMs: 90, tokensIn: 10, tokensOut: 5 },
  { ts: '2026-01-02T00:00:02Z', type: 'tool_call', tool: 'read_file', status: 'ok', durationMs: 95, tokensIn: 10, tokensOut: 5 },
  { ts: '2026-01-02T00:00:03Z', type: 'tool_call', tool: 'write_file', status: 'ok', durationMs: 200 },
  { ts: '2026-01-02T00:00:04Z', type: 'model', status: 'error', durationMs: 500, tokensIn: 200, tokensOut: 60, error: 'timeout' },
  { ts: '2026-01-02T00:00:05Z', type: 'tool_call', tool: 'bash', status: 'ok', durationMs: 5 },
]

test('summarizeRun aggregates an array trace', () => {
  const summary = summarizeRun(traceA)
  assert.equal(summary.steps, 5)
  assert.equal(summary.tokensIn, 120)
  assert.equal(summary.tokensOut, 50)
  assert.equal(summary.durationMs, 1255)
  assert.equal(summary.failures, 1)
  assert.equal(summary.toolCalls, 4)
  assert.deepEqual(summary.tools.map((tool) => tool.tool), ['read_file', 'bash', 'grep'])
  assert.deepEqual(summary.failureKeys, [{ key: 'grep', failures: 1 }])
})

test('summarizeRun accepts { events } and counts malformed entries', () => {
  const wrapped = summarizeRun({ events: traceA })
  assert.equal(wrapped.steps, 5)
  const messy = summarizeRun([{ tool: 'x', status: 'ok' }, null, 'oops', { tokensIn: '10', tokensOut: -5 }])
  assert.equal(messy.steps, 2)
  assert.equal(messy.malformed, 2)
  assert.equal(messy.tokensIn, 10)
  assert.equal(messy.tokensOut, 0)
})

test('parseTraceText reads JSON, wrapped JSON, and JSONL', () => {
  assert.equal(parseTraceText(JSON.stringify([{ tool: 'a' }, { tool: 'b' }])).length, 2)
  assert.equal(parseTraceText('{"events":[{"tool":"a"}]}').length, 1)
  const rows = parseTraceText('{"tool":"a"}\n\n{"tool":"b"}\nnot json')
  assert.equal(rows.length, 3)
  assert.equal(rows[0].tool, 'a')
  assert.equal(rows[2], null)
  assert.deepEqual(parseTraceText('   '), [])
})

test('eventList tolerates null, strings, and non-event objects', () => {
  assert.deepEqual(eventList(null), [])
  assert.deepEqual(eventList('trace'), [])
  assert.deepEqual(eventList({ label: 'run' }), [])
  assert.equal(eventList({ tool: 'a' }).length, 1)
  assert.equal(eventList([1, 2, 3]).length, 3)
})

test('diffRuns reports numeric deltas', () => {
  const diff = diffRuns(traceA, traceB)
  assert.deepEqual(diff.a, { steps: 5, tokensIn: 120, tokensOut: 50, durationMs: 1255, failures: 1, malformed: 0 })
  assert.deepEqual(diff.b, { steps: 6, tokensIn: 230, tokensOut: 75, durationMs: 970, failures: 1, malformed: 0 })
  assert.deepEqual(diff.delta, { steps: 1, tokensIn: 110, tokensOut: 25, durationMs: -285 })
})

test('diffRuns classifies added, removed, changed, and unchanged tools', () => {
  const { tools } = diffRuns(traceA, traceB)
  assert.deepEqual(tools.added, [{ tool: 'write_file', calls: 1, failures: 0, durationMs: 200 }])
  assert.deepEqual(tools.removed, [{ tool: 'grep', calls: 1, failures: 1, durationMs: 30 }])
  assert.equal(tools.changed.length, 1)
  assert.equal(tools.changed[0].tool, 'read_file')
  assert.deepEqual(tools.changed[0].calls, { from: 2, to: 3, delta: 1 })
  assert.deepEqual(tools.changed[0].durationMs, { from: 220, to: 265, delta: 45 })
  assert.equal(tools.unchanged, 1)
})

test('diffRuns reports failure keys added, removed, and changed', () => {
  const before = [
    { tool: 'grep', status: 'error' },
    { tool: 'grep', status: 'error' },
    { type: 'lookup', status: 'error' },
    { type: 'model', status: 'error' },
  ]
  const after = [
    { tool: 'grep', status: 'error' },
    { tool: 'grep', status: 'error' },
    { tool: 'grep', status: 'error' },
    { type: 'model', status: 'error' },
    { type: 'net', status: 'error' },
  ]
  const { failures } = diffRuns(before, after)
  assert.equal(failures.from, 4)
  assert.equal(failures.to, 5)
  assert.equal(failures.delta, 1)
  assert.deepEqual(failures.added, [{ key: 'net', from: 0, to: 1, delta: 1 }])
  assert.deepEqual(failures.removed, [{ key: 'lookup', from: 1, to: 0, delta: -1 }])
  assert.deepEqual(failures.changed, [{ key: 'grep', from: 2, to: 3, delta: 1 }])
})

test('topChanges sorts by absolute delta and honors the limit', () => {
  const top = diffRuns(traceA, traceB, { top: 2 }).topChanges
  assert.equal(top.length, 2)
  assert.equal(top[0].name, 'durationMs')
  assert.equal(top[0].delta, -285)
  assert.equal(top[1].name, 'tokensIn')
  assert.equal(top[1].delta, 110)
  const all = diffRuns(traceA, traceB).topChanges
  for (let index = 1; index < all.length; index += 1) {
    assert.ok(Math.abs(all[index - 1].delta) >= Math.abs(all[index].delta))
  }
})

test('diffRuns handles empty and malformed traces without throwing', () => {
  const empty = diffRuns(null, { events: 'nope' })
  assert.deepEqual(empty.delta, { steps: 0, tokensIn: 0, tokensOut: 0, durationMs: 0 })
  assert.deepEqual(empty.tools, { added: [], removed: [], changed: [], unchanged: 0 })
  assert.deepEqual(empty.topChanges, [])
  const same = diffRuns(traceA, traceA)
  assert.deepEqual(same.tools.added, [])
  assert.deepEqual(same.tools.removed, [])
  assert.deepEqual(same.tools.changed, [])
  assert.deepEqual(same.topChanges, [])
})
