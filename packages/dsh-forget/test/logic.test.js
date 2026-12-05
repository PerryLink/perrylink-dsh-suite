import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyPlan,
  normalizeRules,
  parseRecordsText,
  planForget,
  redactRecord,
  toTime,
} from '../lib/logic.js'

const NOW = '2026-12-05T00:00:00Z'

const records = [
  { id: 'old-note', type: 'note', ts: '2026-10-01T00:00:00Z', text: 'secret note' },
  { id: 'old-log', type: 'log', ts: '2026-11-01T00:00:00Z', body: 'log body', level: 'info' },
  { id: 'fresh-note', type: 'note', ts: '2026-12-04T00:00:00Z', text: 'fresh' },
  { id: 'no-ts', type: 'note', text: 'no timestamp' },
  { id: 'future-note', type: 'note', ts: '2027-01-01T00:00:00Z', text: 'future' },
  null,
]

const rules = [
  { id: 'keep-pinned', match: { type: 'pinned' }, action: 'keep' },
  { id: 'delete-old-notes', match: { type: 'note', olderThanDays: 30 }, action: 'delete' },
  { id: 'redact-old-logs', match: { type: 'log', olderThanDays: 30 }, action: 'redact' },
]

test('planForget buckets records and reports counts and ages', () => {
  const plan = planForget(records, rules, NOW)
  assert.deepEqual(plan.toDelete.map((entry) => entry.id), ['old-note'])
  assert.deepEqual(plan.toRedact.map((entry) => entry.id), ['old-log'])
  assert.deepEqual(plan.keep.map((entry) => entry.id), ['fresh-note', 'no-ts', 'future-note', 'record-6'])
  assert.deepEqual(plan.counts, { total: 6, delete: 1, redact: 1, keep: 4 })
  assert.equal(plan.malformed, 1)
  assert.equal(plan.toDelete[0].ageDays, 65)
  assert.equal(plan.toRedact[0].ageDays, 34)
  assert.equal(plan.toDelete[0].ruleId, 'delete-old-notes')
})

test('the first matching rule wins, so keep can exempt later delete rules', () => {
  const plan = planForget(
    [{ id: 'pinned-old', type: 'pinned', ts: '2026-01-01T00:00:00Z', text: 'keep me' }],
    [
      { id: 'keep-pinned', match: { type: 'pinned' }, action: 'keep' },
      { id: 'delete-old', match: { olderThanDays: 30 }, action: 'delete' },
    ],
    NOW,
  )
  assert.equal(plan.keep.length, 1)
  assert.equal(plan.keep[0].ruleId, 'keep-pinned')
  assert.equal(plan.keep[0].reason, 'matched rule keep-pinned')
})

test('age rules require a parseable timestamp; type-only rules do not', () => {
  const withoutTimestamp = planForget(
    [{ id: 'no-ts', type: 'note', text: 'x' }],
    [{ id: 'delete-old', match: { olderThanDays: 0 }, action: 'delete' }],
    NOW,
  )
  assert.equal(withoutTimestamp.keep.length, 1)
  assert.equal(withoutTimestamp.keep[0].ageDays, -1)
  assert.equal(withoutTimestamp.keep[0].reason, 'no parseable timestamp; kept')

  const typeOnly = planForget(
    [{ id: 'no-ts', type: 'note', text: 'x' }],
    [{ id: 'delete-notes', match: { type: 'note' }, action: 'delete' }],
    NOW,
  )
  assert.equal(typeOnly.toDelete.length, 1)
})

test('planForget tolerates malformed input without throwing', () => {
  const empty = planForget(null, null, NOW)
  assert.deepEqual(empty.counts, { total: 0, delete: 0, redact: 0, keep: 0 })
  assert.equal(empty.rules, 0)

  const plan = planForget(
    [null, 'not a record', { id: 'bad-ts', type: 'note', ts: 'not-a-date' }],
    'not-rules',
    'not-a-date',
  )
  assert.equal(plan.malformed, 2)
  assert.equal(plan.keep.length, 3)
  assert.equal(plan.keep[1].ageDays, -1)
})

test('applyPlan removes deletes and rewrites redactions without mutating input', () => {
  const plan = planForget(records, rules, NOW)
  const before = JSON.parse(JSON.stringify(records))
  const output = applyPlan(records, plan)

  assert.deepEqual(records, before)
  assert.equal(output.length, 5)
  assert.equal(output.some((record) => record?.id === 'old-note'), false)
  const redacted = output.find((record) => record?.id === 'old-log')
  assert.equal(redacted.body, '[REDACTED]')
  assert.equal(redacted.level, '[REDACTED]')
  assert.equal(redacted.type, 'log')
  assert.equal(redacted.ts, '2026-11-01T00:00:00Z')
  assert.deepEqual(redacted.redactedFields, ['body', 'level'])
  assert.equal(redacted.redacted, true)
})

test('applyPlan accepts id-based entries and lets delete win over redact', () => {
  const output = applyPlan(
    [
      { id: 'a', text: 'one' },
      { id: 'b', text: 'two' },
      { id: 'c', text: 'three' },
    ],
    {
      toDelete: [{ id: 'a', action: 'delete' }],
      toRedact: [{ id: 'a', action: 'redact' }, { id: 'b', action: 'redact' }],
    },
  )
  assert.deepEqual(output.map((record) => record.id), ['b', 'c'])
  assert.equal(output[0].text, '[REDACTED]')
  assert.equal(output[1].text, 'three')
})

test('redactRecord preserves metadata and redacts every content field', () => {
  const redacted = redactRecord({
    id: 'r1',
    type: 'note',
    ts: '2026-01-01T00:00:00Z',
    tags: ['a'],
    tenantId: 't1',
    text: 'secret',
    payload: { nested: true },
  })
  assert.equal(redacted.id, 'r1')
  assert.equal(redacted.type, 'note')
  assert.deepEqual(redacted.tags, ['a'])
  assert.equal(redacted.tenantId, 't1')
  assert.equal(redacted.text, '[REDACTED]')
  assert.equal(redacted.payload, '[REDACTED]')
  assert.deepEqual(redacted.redactedFields, ['payload', 'text'])
})

test('normalizeRules fills ids and defaults, and accepts type arrays', () => {
  const normalized = normalizeRules({
    rules: [
      { match: { type: ['Note', 'LOG'], olderThanDays: '7' } },
      { id: 'bad', action: 'explode' },
      null,
    ],
  })
  assert.equal(normalized.length, 2)
  assert.equal(normalized[0].id, 'rule-1')
  assert.deepEqual(normalized[0].match.types, ['note', 'log'])
  assert.equal(normalized[0].match.olderThanDays, 7)
  assert.equal(normalized[0].action, 'keep')
  assert.equal(normalized[1].action, 'keep')
  assert.equal(normalized[1].match.olderThanDays, null)
})

test('parseRecordsText and toTime handle arrays, JSONL, bad lines, and epochs', () => {
  assert.deepEqual(parseRecordsText('[{"id":"a"}]'), [{ id: 'a' }])
  assert.deepEqual(parseRecordsText('{"records":[{"id":"b"}]}'), [{ id: 'b' }])
  assert.deepEqual(parseRecordsText('{"id":"c"}'), [{ id: 'c' }])
  assert.deepEqual(parseRecordsText('{"id":"d"}\nnot json\n'), [{ id: 'd' }, null])
  assert.deepEqual(parseRecordsText(''), [])

  assert.equal(toTime('2026-12-05T00:00:00Z'), Date.parse('2026-12-05T00:00:00Z'))
  assert.equal(toTime(1764892800), 1764892800000)
  assert.equal(toTime(1764892800000), 1764892800000)
  assert.equal(toTime('bad'), null)
  assert.equal(toTime(undefined), null)
})
