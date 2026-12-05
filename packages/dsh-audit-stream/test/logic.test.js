import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GENESIS_HASH,
  append,
  recordHash,
  tail,
  toCef,
  verifyChain,
} from '../lib/logic.js'

const TS = '2026-12-05T12:00:00.000Z'

function threeRecords() {
  let records = append([], { type: 'access', actor: 'alice', action: 'read', target: 'doc:1', detail: { a: 1 } }, TS).records
  records = append(records, { type: 'access', actor: 'bob', action: 'write', target: 'doc:2', detail: { b: 2 } }, TS).records
  records = append(records, { type: 'policy', actor: 'admin', action: 'deny', target: 'doc:3', detail: {} }, TS).records
  return records
}

test('append starts a genesis record', () => {
  const { records, record } = append([], {
    type: 'access',
    actor: 'alice',
    action: 'read',
    target: 'doc:1',
    detail: { id: 1 },
  }, TS)
  assert.equal(records.length, 1)
  assert.equal(record.seq, 1)
  assert.equal(record.prevHash, GENESIS_HASH)
  assert.equal(record.ts, TS)
  assert.match(record.hash, /^[0-9a-f]{64}$/)
  assert.deepEqual(record.detail, { id: 1 })
})

test('append chains records and ignores malformed lines', () => {
  const first = append([], { action: 'read' }, TS).records
  const withGap = [...first, { malformed: true, raw: '{oops' }]
  const second = append(withGap, { action: 'write', actor: 'bob' }, TS)
  assert.equal(second.record.seq, 2)
  assert.equal(second.record.prevHash, first[0].hash)
  assert.equal(second.records.length, 3)
  assert.equal(second.record.actor, 'bob')
})

test('verifyChain accepts a well-formed chain and reports the last hash', () => {
  const records = threeRecords()
  const result = verifyChain(records)
  assert.equal(result.valid, true)
  assert.equal(result.count, 3)
  assert.equal(result.malformed, 0)
  assert.equal(result.brokenAt, null)
  assert.deepEqual(result.problems, [])
  assert.equal(result.lastHash, records[2].hash)
})

test('verifyChain detects tampered fields and broken links', () => {
  const records = threeRecords()
  const tampered = records.map((record, index) => (
    index === 1 ? { ...record, detail: { b: 999 } } : record
  ))
  const tamperedResult = verifyChain(tampered)
  assert.equal(tamperedResult.valid, false)
  assert.equal(tamperedResult.brokenAt, 1)
  assert.equal(tamperedResult.problems.some((problem) => problem.includes('hash mismatch')), true)

  const relinked = records.map((record, index) => (
    index === 2 ? { ...record, prevHash: records[0].hash } : record
  ))
  const relinkedResult = verifyChain(relinked)
  assert.equal(relinkedResult.valid, false)
  assert.equal(relinkedResult.problems.some((problem) => problem.includes('prevHash')), true)
})

test('verifyChain detects malformed records, bad sequence, and head truncation', () => {
  const records = threeRecords()
  const withMalformed = verifyChain([...records, { malformed: true, raw: 'nope' }])
  assert.equal(withMalformed.valid, false)
  assert.equal(withMalformed.malformed, 1)
  assert.equal(withMalformed.count, 4)
  assert.equal(withMalformed.brokenAt, 3)

  const badSeq = records.map((record, index) => (index === 2 ? { ...record, seq: 9 } : record))
  assert.equal(verifyChain(badSeq).valid, false)

  const truncated = verifyChain(records.slice(1))
  assert.equal(truncated.valid, false)
  assert.equal(truncated.problems.length >= 2, true)
  assert.equal(verifyChain(null).valid, true)
})

test('tail returns the last N records and clamps the limit', () => {
  const records = threeRecords()
  assert.deepEqual(tail(records, 2).map((record) => record.seq), [2, 3])
  assert.equal(tail(records, 0).length, 0)
  assert.equal(tail(records, -4).length, 0)
  assert.equal(tail(records, 999).length, 3)
  assert.equal(tail(records).length, 3)
  assert.deepEqual(tail(null, 5), [])
})

test('toCef emits one escaped CEF line per record', () => {
  const records = threeRecords().map((record, index) => (
    index === 0 ? { ...record, target: 'doc=1' } : record
  ))
  const cef = toCef(records)
  const lines = cef.split('\n')
  assert.equal(lines.length, 3)
  assert.equal(lines[0].startsWith('CEF:0|PerryLink|dsh-audit-stream|0.1.0|access|read|3|'), true)
  assert.equal(lines[0].includes('suser=alice'), true)
  assert.equal(lines[0].includes('cs1=doc\\=1'), true)
  assert.equal(lines[2].includes('|8|'), true)
  const special = toCef([{ ...records[0], type: 'access|odd', action: 'read' }])
  assert.equal(special.includes('|access\\|odd|read|3|'), true)
  assert.equal(toCef([]), '')
  assert.equal(toCef([{ malformed: true, raw: 'x' }]), '')
})

test('record hashes are canonical across detail key order', () => {
  const left = append([], { action: 'read', detail: { a: 1, b: 2 } }, TS).record
  const right = append([], { action: 'read', detail: { b: 2, a: 1 } }, TS).record
  assert.equal(left.hash, right.hash)
  assert.equal(recordHash(left), left.hash)
  assert.notEqual(recordHash({ ...left, target: 'other' }), left.hash)
})

test('append tolerates malformed events and defaults timestamps', () => {
  const { record } = append(null, null, undefined)
  assert.equal(record.seq, 1)
  assert.equal(record.type, 'event')
  assert.equal(record.actor, 'system')
  assert.equal(record.action, 'unknown')
  assert.equal(record.target, '')
  assert.deepEqual(record.detail, {})
  assert.match(record.ts, /^\d{4}-\d{2}-\d{2}T/)
})
