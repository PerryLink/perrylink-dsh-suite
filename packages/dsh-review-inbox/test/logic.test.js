import test from 'node:test'
import assert from 'node:assert/strict'
import {
  decide,
  enqueue,
  isOverdue,
  listItems,
  normalizeQueue,
  summarizeQueue,
} from '../lib/logic.js'

const NOW = '2026-12-05T12:00:00.000Z'

function item(overrides = {}) {
  return {
    id: 'rev-1',
    title: 'Approve refund',
    sessionId: 's-1',
    risk: 'medium',
    assignee: 'ana',
    slaDue: '2026-12-05T18:00:00.000Z',
    status: 'pending',
    createdAt: '2026-12-05T08:00:00.000Z',
    comments: [],
    ...overrides,
  }
}

test('enqueue appends a normalized item with defaults', () => {
  const result = enqueue({ items: [] }, {
    title: '  Refund request  ',
    sessionId: 's-9',
    risk: 'HIGH',
    assignee: 'ana',
    slaDue: '2026-12-06T00:00:00.000Z',
    createdAt: '2026-12-05T10:00:00.000Z',
  })
  assert.equal(result.added, true)
  assert.equal(result.item.id, 'rev-1')
  assert.equal(result.item.title, 'Refund request')
  assert.equal(result.item.risk, 'high')
  assert.equal(result.item.status, 'pending')
  assert.deepEqual(result.item.comments, [])
  assert.equal(result.queue.items.length, 1)
})

test('enqueue tolerates malformed queue and item data', () => {
  const result = enqueue(null, null)
  assert.equal(result.queue.items.length, 1)
  assert.equal(result.item.title, '(untitled)')
  assert.equal(result.item.risk, 'medium')
  assert.equal(result.item.assignee, '')
  assert.deepEqual(normalizeQueue('not a queue').items, [])
})

test('enqueue replaces a duplicate id and keeps existing comments', () => {
  const first = enqueue({ items: [] }, item({ id: 'r-1' }))
  const decided = decide(first.queue, { id: 'r-1', decision: 'defer', note: 'need invoice', now: NOW })
  const second = enqueue(decided.queue, item({ id: 'r-1', title: 'Refund request v2', risk: 'critical' }))
  assert.equal(second.added, false)
  assert.equal(second.queue.items.length, 1)
  assert.equal(second.item.title, 'Refund request v2')
  assert.equal(second.item.risk, 'critical')
  assert.equal(second.item.comments.length, 1)
  assert.equal(second.item.comments[0].note, 'need invoice')
})

test('isOverdue only flags pending items past their deadline', () => {
  assert.equal(isOverdue(item({ slaDue: '2026-12-05T11:00:00.000Z' }), NOW), true)
  assert.equal(isOverdue(item({ slaDue: '2026-12-05T13:00:00.000Z' }), NOW), false)
  assert.equal(isOverdue(item({ slaDue: '2026-12-05T12:00:00.000Z' }), NOW), false)
  assert.equal(isOverdue(item({ status: 'approved', slaDue: '2026-12-05T11:00:00.000Z' }), NOW), false)
  assert.equal(isOverdue(item({ slaDue: 'not-a-date' }), NOW), false)
  assert.equal(isOverdue(null, NOW), false)
})

test('listItems filters by status, assignee, and overdue', () => {
  const queue = {
    items: [
      item({ id: 'a', risk: 'low', slaDue: '2026-12-05T14:00:00.000Z' }),
      item({ id: 'b', risk: 'critical', slaDue: '2026-12-05T10:00:00.000Z' }),
      item({ id: 'c', risk: 'high', assignee: 'bo', slaDue: '2026-12-05T09:00:00.000Z' }),
      item({ id: 'd', status: 'approved', risk: 'high', slaDue: '2026-12-05T09:00:00.000Z' }),
    ],
  }
  assert.deepEqual(listItems(queue, { now: NOW }).map((entry) => entry.id), ['b', 'c', 'd', 'a'])
  assert.deepEqual(listItems(queue, { status: 'pending', now: NOW }).map((entry) => entry.id), ['b', 'c', 'a'])
  assert.deepEqual(listItems(queue, { assignee: 'bo', now: NOW }).map((entry) => entry.id), ['c'])
  assert.deepEqual(listItems(queue, { overdue: true, now: NOW }).map((entry) => entry.id), ['b', 'c'])
  assert.deepEqual(listItems(queue, { overdue: false, now: NOW }).map((entry) => entry.id), ['d', 'a'])
})

test('summarizeQueue counts overdue and groups by assignee', () => {
  const summary = summarizeQueue({
    items: [
      item({ id: 'a', assignee: 'ana', slaDue: '2026-12-05T10:00:00.000Z' }),
      item({ id: 'b', assignee: 'ana', slaDue: '2026-12-05T13:00:00.000Z' }),
      item({ id: 'c', assignee: '', slaDue: '2026-12-05T09:00:00.000Z' }),
      item({ id: 'd', status: 'approved', assignee: 'bo', slaDue: '2026-12-05T09:00:00.000Z' }),
    ],
  }, { now: NOW })
  assert.equal(summary.total, 4)
  assert.equal(summary.overdue, 2)
  assert.deepEqual(summary.byAssignee, [
    { assignee: 'ana', count: 2, overdue: 1 },
    { assignee: '(unassigned)', count: 1, overdue: 1 },
    { assignee: 'bo', count: 1, overdue: 0 },
  ])
  assert.deepEqual(summary.byStatus, [
    { status: 'pending', count: 3 },
    { status: 'approved', count: 1 },
  ])
})

test('decide changes status and appends a comment', () => {
  const queue = { items: [item({ id: 'r-1' })] }
  const approved = decide(queue, { id: 'r-1', decision: 'approve', note: 'ok', now: NOW })
  assert.equal(approved.changed, true)
  assert.equal(approved.item.status, 'approved')
  assert.deepEqual(approved.item.comments, [{ at: NOW, decision: 'approve', note: 'ok' }])

  const deferred = decide(approved.queue, { id: 'r-1', decision: 'defer', note: 'later', now: NOW })
  assert.equal(deferred.item.status, 'pending')
  assert.equal(deferred.item.comments.length, 2)
})

test('decide reports missing items and invalid decisions without throwing', () => {
  const queue = { items: [item({ id: 'r-1' })] }
  const missing = decide(queue, { id: 'nope', decision: 'approve', now: NOW })
  assert.equal(missing.error, 'not-found')
  assert.equal(missing.changed, false)
  assert.equal(missing.queue.items.length, 1)

  const invalid = decide(queue, { id: 'r-1', decision: 'maybe', now: NOW })
  assert.equal(invalid.error, 'invalid-decision')
  assert.equal(invalid.item.status, 'pending')
  assert.equal(invalid.queue.items[0].comments.length, 0)
})
