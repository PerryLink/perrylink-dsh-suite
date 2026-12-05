import test from 'node:test'
import assert from 'node:assert/strict'
import {
  diffReplay,
  hashValue,
  parseReplayText,
  planReplay,
  stableStringify,
  summarizeArgs,
} from '../lib/logic.js'

const events = [
  { type: 'message', content: 'plan' },
  { ts: 't1', type: 'tool_call', tool: 'search', args: { q: 'deploy' }, status: 'ok', result: { hits: 2 } },
  { ts: 't2', type: 'tool_call', tool: 'read', args: { path: 'a.txt' }, status: 'ok', output: 'hello' },
  { ts: 't3', type: 'tool_call', tool: 'write', args: { path: 'b.txt', text: 'x' }, status: 'error', error: 'EACCES' },
  null,
]

test('stableStringify and hashValue are deterministic and cycle-safe', () => {
  assert.equal(stableStringify({ b: 1, a: [2, 3] }), '{"a":[2,3],"b":1}')
  assert.equal(hashValue({ b: 1, a: 2 }), hashValue({ a: 2, b: 1 }))
  assert.notEqual(hashValue({ a: 1 }), hashValue({ a: 2 }))
  const circular = {}
  circular.self = circular
  assert.equal(typeof hashValue(circular), 'string')
  assert.match(stableStringify(circular), /circular/)
})

test('summarizeArgs sorts keys, truncates previews, and hashes stably', () => {
  const first = summarizeArgs({ b: 1, a: 2 })
  const second = summarizeArgs({ a: 2, b: 1 })
  assert.deepEqual(first.keys, ['a', 'b'])
  assert.equal(first.hash, second.hash)
  assert.equal(first.chars, second.chars)

  const long = summarizeArgs({ text: 'x'.repeat(300) })
  assert.equal(long.preview.length, 120)
  assert.match(long.preview, /\.\.\.$/)
  assert.deepEqual(summarizeArgs(undefined), { keys: [], chars: 0, preview: '', hash: '' })
})

test('planReplay extracts tool calls and counts skipped and malformed events', () => {
  const plan = planReplay(events)
  assert.equal(plan.total, 3)
  assert.equal(plan.sourceEvents, 5)
  assert.equal(plan.skipped, 1)
  assert.equal(plan.malformed, 1)
  assert.deepEqual(plan.tools, ['read', 'search', 'write'])
  assert.deepEqual(plan.steps.map((step) => step.tool), ['search', 'read', 'write'])
  assert.deepEqual(plan.steps.map((step) => step.step), [1, 2, 3])
  assert.deepEqual(plan.steps.map((step) => step.eventIndex), [1, 2, 3])
  assert.equal(planReplay(null).total, 0)
})

test('plan steps carry argument summaries and expected result or error hashes', () => {
  const plan = planReplay(events)
  const search = plan.steps[0]
  assert.deepEqual(search.args.keys, ['q'])
  assert.equal(search.args.hash, hashValue({ q: 'deploy' }))
  assert.equal(search.expected.status, 'ok')
  assert.equal(search.expected.resultHash, hashValue({ hits: 2 }))
  assert.equal(search.expected.errorHash, '')

  const write = plan.steps[2]
  assert.equal(write.expected.status, 'error')
  assert.equal(write.expected.resultHash, '')
  assert.equal(write.expected.errorHash, hashValue('EACCES'))
})

test('diffReplay reports no differences for an identical replay', () => {
  const plan = planReplay(events)
  const fromSteps = diffReplay(plan, plan.steps)
  assert.equal(fromSteps.ok, true)
  assert.deepEqual(fromSteps.counts, { missing: 0, order: 0, mismatch: 0, unexpected: 0 })
  assert.equal(fromSteps.expected, 3)
  assert.equal(fromSteps.actual, 3)

  const fromEvents = diffReplay(plan, events)
  assert.equal(fromEvents.ok, true)

  const fromPlanObject = diffReplay(plan, { steps: plan.steps })
  assert.equal(fromPlanObject.ok, true)

  const fromSingleEvent = diffReplay(plan, events[1])
  assert.equal(fromSingleEvent.actual, 1)
  assert.equal(fromSingleEvent.missing.length, 2)
})

test('diffReplay reports a missing step', () => {
  const plan = planReplay(events)
  const diff = diffReplay(plan, [events[1], events[2]])
  assert.equal(diff.ok, false)
  assert.deepEqual(diff.missing, [{ step: 3, tool: 'write' }])
  assert.deepEqual(diff.counts, { missing: 1, order: 0, mismatch: 0, unexpected: 0 })
})

test('diffReplay reports out-of-order calls and unused extras', () => {
  const plan = planReplay(events)
  const listEvent = { type: 'tool_call', tool: 'list', args: { dir: '.' }, status: 'ok', result: [] }
  const diff = diffReplay(plan, [events[1], listEvent, events[2], events[3]])
  assert.equal(diff.ok, false)
  assert.equal(diff.counts.order, 1)
  assert.equal(diff.counts.unexpected, 1)
  assert.equal(diff.order[0].tool, 'read')
  assert.deepEqual(diff.order[0].skipped, ['list'])
  assert.deepEqual(diff.unexpected, [{ index: 1, tool: 'list' }])
})

test('diffReplay detects result mismatches and missing actual results', () => {
  const plan = planReplay(events)
  const wrong = { ...events[1], result: { hits: 99 } }
  const mismatch = diffReplay(plan, [wrong, events[2], events[3]])
  assert.equal(mismatch.counts.mismatch, 1)
  assert.equal(mismatch.mismatch[0].reason, 'result-mismatch')
  assert.equal(mismatch.mismatch[0].expectedHash, hashValue({ hits: 2 }))
  assert.equal(mismatch.mismatch[0].actualHash, hashValue({ hits: 99 }))

  const noResult = { ts: 't1', type: 'tool_call', tool: 'search', args: { q: 'deploy' }, status: 'ok' }
  const missingResult = diffReplay(plan, [noResult, events[2], events[3]])
  assert.equal(missingResult.mismatch[0].reason, 'missing-result')
  assert.equal(missingResult.mismatch[0].actualHash, '')
})

test('diffReplay ignores non-tool events and flags trailing extra calls', () => {
  const plan = planReplay(events)
  const extra = { type: 'tool_call', tool: 'notify', args: { channel: '#ops' }, status: 'ok', result: true }
  const diff = diffReplay(plan, [events[0], events[1], events[2], events[3], extra])
  assert.equal(diff.counts.mismatch, 0)
  assert.equal(diff.counts.missing, 0)
  assert.deepEqual(diff.unexpected, [{ index: 4, tool: 'notify' }])
})

test('parseReplayText accepts arrays, wrappers, and JSONL', () => {
  const plan = planReplay(events)
  assert.deepEqual(parseReplayText(JSON.stringify(plan)), plan.steps)
  assert.deepEqual(parseReplayText('{"actual":[{"tool":"x"}]}'), [{ tool: 'x' }])
  assert.deepEqual(parseReplayText('{"events":[{"tool":"y"}]}'), [{ tool: 'y' }])
  assert.deepEqual(parseReplayText('{"tool":"z"}\nnot json\n'), [{ tool: 'z' }, null])
  assert.deepEqual(parseReplayText(''), [])
})
