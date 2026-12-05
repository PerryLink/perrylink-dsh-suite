import test from 'node:test'
import assert from 'node:assert/strict'
import { diffContracts, normalizeContract, validateContract } from '../lib/logic.js'

const contract = {
  name: 'users',
  fields: {
    id: { type: 'integer', required: true, min: 1 },
    email: { type: 'string', required: true, pattern: '^[^@]+@[^@]+$' },
    role: { type: 'string', enum: ['admin', 'member'] },
    score: { type: 'number', min: 0, max: 1 },
    active: { type: 'boolean' },
  },
}

test('valid data produces no findings', () => {
  const result = validateContract({ id: 2, email: 'a@b.co', role: 'admin', score: 0.5, active: true }, contract)
  assert.equal(result.valid, true)
  assert.equal(result.findings.length, 0)
  assert.deepEqual(result.contract, { name: 'users', fields: 5 })
  assert.equal(result.summary.checks, 5)
})

test('missing required fields are reported, optional missing fields are not', () => {
  const result = validateContract({ id: 1, email: '' }, contract)
  assert.equal(result.valid, false)
  assert.equal(result.summary.missing, 1)
  assert.equal(result.findings[0].field, 'email')
  assert.equal(result.findings[0].code, 'missing')
  assert.equal(result.findings.some((finding) => finding.field === 'role'), false)
})

test('type mismatches are reported without throwing', () => {
  const result = validateContract({ id: 1.5, email: 42, role: true, score: 'x', active: 'no' }, contract)
  assert.equal(result.summary.type, 5)
  assert.equal(result.findings.every((finding) => finding.code === 'type'), true)
})

test('numeric min and max bounds are enforced', () => {
  const result = validateContract({ id: 0, email: 'a@b', score: 1.5 }, contract)
  assert.equal(result.summary.range, 2)
  assert.equal(result.findings.some((finding) => finding.code === 'min' && finding.field === 'id'), true)
  assert.equal(result.findings.some((finding) => finding.code === 'max' && finding.field === 'score'), true)
})

test('pattern and enum constraints are enforced', () => {
  const result = validateContract({ id: 1, email: 'not-an-email', role: 'owner' }, contract)
  assert.equal(result.summary.pattern, 1)
  assert.equal(result.summary.enum, 1)
  assert.equal(result.findings.some((finding) => finding.code === 'pattern'), true)
  assert.equal(result.findings.some((finding) => finding.code === 'enum'), true)
})

test('array input validates every record and reports the record index', () => {
  const result = validateContract(
    [{ id: 1, email: 'a@b' }, { id: 'x', email: 'c@d' }],
    contract,
  )
  assert.equal(result.summary.records, 2)
  assert.equal(result.summary.type, 1)
  const finding = result.findings.find((item) => item.code === 'type')
  assert.equal(finding.record, 1)
  assert.equal(finding.field, 'id')
})

test('malformed contracts and data do not throw', () => {
  const result = validateContract(null, null)
  assert.equal(result.valid, false)
  assert.equal(result.findings.some((finding) => finding.code === 'invalid-contract'), true)
  assert.equal(result.findings.some((finding) => finding.code === 'invalid-data'), true)

  const badField = validateContract({}, { fields: { age: { type: 'date' }, broken: 'x' } })
  assert.equal(badField.summary.invalid, 2)
  assert.equal(badField.findings.every((finding) => finding.code === 'invalid-contract'), true)
})

test('invalid patterns are reported once and skipped safely', () => {
  const result = validateContract({ code: 'x' }, { fields: { code: { type: 'string', pattern: '[' } } })
  assert.equal(result.findings.length, 1)
  assert.equal(result.findings[0].code, 'invalid-pattern')
  assert.equal(result.summary.checks, 1)
})

test('contract diff reports added, removed, and changed fields', () => {
  const diff = diffContracts(
    {
      name: 'v1',
      fields: {
        id: { type: 'string', required: true },
        email: { type: 'string' },
        role: { type: 'string', enum: ['admin'] },
      },
    },
    {
      name: 'v2',
      fields: {
        id: { type: 'integer', required: true },
        role: { type: 'string', enum: ['admin', 'member'] },
        score: { type: 'number' },
      },
    },
  )
  assert.deepEqual(diff.added, ['score'])
  assert.deepEqual(diff.removed, ['email'])
  assert.deepEqual(diff.changed.map((entry) => entry.field), ['id', 'role'])
  assert.deepEqual(diff.changed.find((entry) => entry.field === 'id').keys, ['type'])
  assert.deepEqual(diff.changed.find((entry) => entry.field === 'role').keys, ['enum'])
  assert.equal(diff.unchanged, 0)
  assert.deepEqual(diff.summary, { added: 1, removed: 1, changed: 2, unchanged: 0 })
})

test('contract diff ignores key order and defaults', () => {
  const left = { name: 'same', fields: { id: { type: 'integer', required: true } } }
  const right = { fields: { id: { required: true, type: 'integer' } }, name: 'same' }
  const diff = diffContracts(left, right)
  assert.deepEqual(diff.added, [])
  assert.deepEqual(diff.removed, [])
  assert.deepEqual(diff.changed, [])
  assert.equal(diff.unchanged, 1)
  assert.equal(normalizeContract(left).fields.id.min, null)
})
