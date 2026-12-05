import test from 'node:test'
import assert from 'node:assert/strict'
import {
  acceptHandoff,
  createHandoff,
  listHandoffs,
  normalizeStore,
  summarizeHandoff,
} from '../lib/logic.js'

const base = {
  task: 'Finish the parser',
  from: 'planner',
  to: 'builder',
  context: {
    goal: 'Ship a green parser test suite.',
    done: ['API sketch'],
    pending: ['Implement lexer', 'Implement parser'],
    files: ['src/parser.js'],
    decisions: ['No new dependencies'],
  },
  createdAt: '2026-01-01T00:00:00.000Z',
}

test('createHandoff normalizes a complete handoff', () => {
  const handoff = createHandoff({ ...base, id: 'ho-1' })
  assert.equal(handoff.id, 'ho-1')
  assert.equal(handoff.status, 'pending')
  assert.equal(handoff.from, 'planner')
  assert.deepEqual(handoff.context.done, ['API sketch'])
  assert.deepEqual(handoff.context.files, ['src/parser.js'])
  assert.equal(handoff.acceptedAt, null)
})

test('createHandoff generates a stable id and defers to defaults', () => {
  const input = {
    task: '  Write docs  ',
    createdAt: '2026-02-02T00:00:00.000Z',
    context: { done: 'one item', pending: [' item two ', 'item two'] },
  }
  const first = createHandoff(input)
  const second = createHandoff(input)
  assert.match(first.id, /^ho-[0-9a-f]{10}$/)
  assert.equal(first.id, second.id)
  assert.equal(first.task, 'Write docs')
  assert.deepEqual(first.context.done, ['one item'])
  assert.deepEqual(first.context.pending, ['item two'])
  assert.deepEqual(first.context.files, [])
})

test('createHandoff returns null when the task is missing or malformed', () => {
  assert.equal(createHandoff({}), null)
  assert.equal(createHandoff({ task: '   ' }), null)
  assert.equal(createHandoff(null), null)
})

test('acceptHandoff stamps the new status and does not mutate its input', () => {
  const handoff = createHandoff({ ...base, id: 'ho-2' })
  const before = JSON.stringify(handoff)
  const accepted = acceptHandoff(handoff, { acceptedAt: '2026-01-02T00:00:00.000Z' })
  assert.equal(accepted.status, 'accepted')
  assert.equal(accepted.acceptedBy, 'builder')
  assert.equal(accepted.acceptedAt, '2026-01-02T00:00:00.000Z')
  assert.equal(JSON.stringify(handoff), before)
})

test('acceptHandoff is idempotent and honors an explicit acceptor', () => {
  const accepted = acceptHandoff(createHandoff({ ...base, id: 'ho-3' }), {
    by: 'reviewer',
    acceptedAt: '2026-01-03T00:00:00.000Z',
  })
  const again = acceptHandoff(accepted, { by: 'someone-else', acceptedAt: '2026-01-04T00:00:00.000Z' })
  assert.equal(again.acceptedBy, 'reviewer')
  assert.equal(again.acceptedAt, '2026-01-03T00:00:00.000Z')
  assert.equal(acceptHandoff({}), null)
})

test('normalizeStore accepts an array or an object and dedupes ids', () => {
  const fromArray = normalizeStore([createHandoff({ ...base, id: 'ho-a' })])
  assert.equal(fromArray.version, 1)
  assert.equal(fromArray.handoffs.length, 1)

  const fromObject = normalizeStore({
    version: 4,
    handoffs: [
      createHandoff({ ...base, id: 'ho-b', task: 'first' }),
      createHandoff({ ...base, id: 'ho-b', task: 'second' }),
      { context: {} },
    ],
  })
  assert.equal(fromObject.version, 4)
  assert.equal(fromObject.handoffs.length, 1)
  assert.equal(fromObject.handoffs[0].task, 'second')
})

test('listHandoffs filters by status, recipient, and text', () => {
  const store = normalizeStore([
    createHandoff({ ...base, id: 'ho-1', createdAt: '2026-01-01T00:00:00.000Z', to: 'builder' }),
    createHandoff({ ...base, id: 'ho-2', task: 'Review PR', createdAt: '2026-01-03T00:00:00.000Z', to: 'reviewer' }),
    createHandoff({ ...base, id: 'ho-3', task: 'Check parser', createdAt: '2026-01-02T00:00:00.000Z', to: 'auditor', status: 'accepted' }),
  ])
  assert.deepEqual(listHandoffs(store, { to: 'BUILDER' }).map((item) => item.id), ['ho-1'])
  assert.deepEqual(listHandoffs(store, { status: 'accepted' }).map((item) => item.id), ['ho-3'])
  assert.deepEqual(listHandoffs(store, { q: 'review' }).map((item) => item.id), ['ho-2'])
})

test('listHandoffs sorts newest first and applies limit', () => {
  const store = normalizeStore([
    createHandoff({ ...base, id: 'ho-1', createdAt: '2026-01-01T00:00:00.000Z' }),
    createHandoff({ ...base, id: 'ho-2', createdAt: '2026-01-03T00:00:00.000Z' }),
    createHandoff({ ...base, id: 'ho-3', createdAt: '2026-01-02T00:00:00.000Z' }),
  ])
  assert.deepEqual(listHandoffs(store).map((item) => item.id), ['ho-2', 'ho-3', 'ho-1'])
  assert.deepEqual(listHandoffs(store, { limit: 2 }).map((item) => item.id), ['ho-2', 'ho-3'])
  assert.deepEqual(listHandoffs({ handoffs: [] }), [])
})

test('summarizeHandoff renders every section as Markdown', () => {
  const accepted = acceptHandoff(createHandoff({ ...base, id: 'ho-9' }), {
    acceptedAt: '2026-01-05T00:00:00.000Z',
  })
  const markdown = summarizeHandoff(accepted)
  assert.match(markdown, /^# Handoff: Finish the parser/m)
  assert.match(markdown, /- \*\*Status:\*\* accepted/)
  assert.match(markdown, /## Goal\n\nShip a green parser test suite\./)
  assert.match(markdown, /## Done\n\n- API sketch/)
  assert.match(markdown, /## Pending\n\n- Implement lexer\n- Implement parser/)
  assert.match(markdown, /## Files\n\n- src\/parser\.js/)
  assert.match(markdown, /## Decisions\n\n- No new dependencies/)
})

test('summarizeHandoff marks empty sections and rejects invalid input', () => {
  const markdown = summarizeHandoff({ task: 'Empty', createdAt: '2026-01-01T00:00:00.000Z' })
  assert.match(markdown, /_No goal recorded\._/)
  assert.match(markdown, /_None recorded\._/)
  assert.equal(summarizeHandoff({}), '')
})
