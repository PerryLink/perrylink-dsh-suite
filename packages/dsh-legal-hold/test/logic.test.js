import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkHold,
  createHold,
  listHolds,
  normalizeStore,
  releaseHold,
} from '../lib/logic.js'

const base = {
  matter: 'Case 2026-001',
  custodians: ['alice', 'bob', 'alice'],
  sources: ['email', 'sharepoint:legal'],
  startedAt: '2026-01-01T00:00:00.000Z',
  notes: 'Preserve all correspondence.',
}

test('createHold normalizes custodians, sources, and status', () => {
  const hold = createHold({ ...base, id: 'lh-1' })
  assert.equal(hold.id, 'lh-1')
  assert.deepEqual(hold.custodians, ['alice', 'bob'])
  assert.deepEqual(hold.sources, ['email', 'sharepoint:legal'])
  assert.equal(hold.status, 'active')
  assert.equal(hold.releasedAt, null)
  assert.equal(hold.notes, 'Preserve all correspondence.')
})

test('createHold generates a stable id and accepts scalar custodians', () => {
  const input = {
    matter: ' Case 2026-002 ',
    custodians: 'carol',
    sources: 'email',
    startedAt: '2026-02-02T00:00:00.000Z',
  }
  const first = createHold(input)
  const second = createHold(input)
  assert.match(first.id, /^lh-[0-9a-f]{10}$/)
  assert.equal(first.id, second.id)
  assert.equal(first.matter, 'Case 2026-002')
  assert.deepEqual(first.custodians, ['carol'])
  assert.deepEqual(first.sources, ['email'])
})

test('createHold returns null when the matter is missing or malformed', () => {
  assert.equal(createHold({}), null)
  assert.equal(createHold({ matter: '   ' }), null)
  assert.equal(createHold(null), null)
})

test('checkHold passes a complete hold', () => {
  const result = checkHold(createHold({ ...base, id: 'lh-1' }))
  assert.equal(result.ok, true)
  assert.equal(result.issueCount, 0)
  assert.deepEqual(result.issues, [])
  assert.equal(result.status, 'active')
})

test('checkHold reports missing custodians, sources, and start date', () => {
  const result = checkHold({ id: 'lh-x', matter: 'Case', custodians: [], sources: [] })
  assert.equal(result.ok, false)
  assert.deepEqual(result.issues.map((issue) => issue.code), [
    'missing-custodians',
    'missing-sources',
    'missing-startedAt',
  ])
})

test('checkHold reports a missing matter and an invalid date', () => {
  const result = checkHold({
    id: 'lh-y',
    matter: '',
    custodians: ['alice'],
    sources: ['email'],
    startedAt: 'not-a-date',
  })
  assert.deepEqual(result.issues.map((issue) => issue.code), ['missing-matter', 'invalid-startedAt'])
})

test('checkHold handles a non-object without throwing', () => {
  const result = checkHold(null)
  assert.equal(result.ok, false)
  assert.equal(result.issueCount, 1)
  assert.equal(result.issues[0].code, 'invalid-hold')
})

test('releaseHold sets the release fields, appends notes, and does not mutate', () => {
  const hold = createHold({ ...base, id: 'lh-2' })
  const before = JSON.stringify(hold)
  const released = releaseHold(hold, {
    releasedAt: '2026-03-03T00:00:00.000Z',
    notes: 'Matter closed.',
  })
  assert.equal(released.status, 'released')
  assert.equal(released.releasedAt, '2026-03-03T00:00:00.000Z')
  assert.equal(released.notes, 'Preserve all correspondence.; Matter closed.')
  assert.equal(JSON.stringify(hold), before)
})

test('releaseHold is idempotent and preserves the first release time', () => {
  const released = releaseHold(createHold({ ...base, id: 'lh-3' }), {
    releasedAt: '2026-03-03T00:00:00.000Z',
  })
  const again = releaseHold(released, {
    releasedAt: '2026-04-04T00:00:00.000Z',
    notes: 'second release',
  })
  assert.equal(again.releasedAt, '2026-03-03T00:00:00.000Z')
  assert.equal(again.notes, released.notes)
  assert.equal(releaseHold({}, {}), null)
})

test('normalizeStore accepts an array or an object and dedupes ids', () => {
  const fromArray = normalizeStore([createHold({ ...base, id: 'lh-a' })])
  assert.equal(fromArray.version, 1)
  assert.equal(fromArray.holds.length, 1)

  const fromObject = normalizeStore({
    version: 2,
    holds: [
      createHold({ ...base, id: 'lh-b', matter: 'first' }),
      createHold({ ...base, id: 'lh-b', matter: 'second' }),
      { custodians: [] },
    ],
  })
  assert.equal(fromObject.version, 2)
  assert.equal(fromObject.holds.length, 1)
  assert.equal(fromObject.holds[0].matter, 'second')
})

test('listHolds filters by status, matter, and custodian', () => {
  const store = normalizeStore([
    createHold({ ...base, id: 'lh-1', matter: 'Case Alpha' }),
    createHold({ ...base, id: 'lh-2', matter: 'Case Beta', custodians: ['dave'], startedAt: '2026-01-02T00:00:00.000Z' }),
    createHold({ ...base, id: 'lh-3', matter: 'Case Gamma', custodians: ['dave'], startedAt: '2026-01-03T00:00:00.000Z', status: 'released', releasedAt: '2026-02-01T00:00:00.000Z' }),
  ])
  assert.deepEqual(listHolds(store, { status: 'released' }).map((hold) => hold.id), ['lh-3'])
  assert.deepEqual(listHolds(store, { matter: 'case beta' }).map((hold) => hold.id), ['lh-2'])
  assert.deepEqual(listHolds(store, { custodian: 'DAVE' }).map((hold) => hold.id), ['lh-3', 'lh-2'])
})

test('listHolds sorts newest first, applies limits, and handles empty stores', () => {
  const store = normalizeStore([
    createHold({ ...base, id: 'lh-1', startedAt: '2026-01-01T00:00:00.000Z' }),
    createHold({ ...base, id: 'lh-2', startedAt: '2026-01-03T00:00:00.000Z' }),
    createHold({ ...base, id: 'lh-3', startedAt: '2026-01-02T00:00:00.000Z' }),
  ])
  assert.deepEqual(listHolds(store).map((hold) => hold.id), ['lh-2', 'lh-3', 'lh-1'])
  assert.deepEqual(listHolds(store, { limit: 1 }).map((hold) => hold.id), ['lh-2'])
  assert.deepEqual(listHolds(null), [])
})
