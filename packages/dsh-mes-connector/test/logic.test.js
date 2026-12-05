import test from 'node:test'
import assert from 'node:assert/strict'
import {
  mapRecords,
  normalizeMapping,
  summary,
  validateMapping,
} from '../lib/logic.js'

const mapping = {
  sourceFields: ['order_no', 'qty', 'due_date', 'line'],
  targetFields: ['orderNo', 'quantity', 'dueDate', 'lineCode'],
  rules: [
    { source: 'order_no', target: 'orderNo', transform: 'uppercase' },
    { source: 'qty', target: 'quantity', transform: 'number' },
    { source: 'due_date', target: 'dueDate', transform: 'date' },
    { source: 'line', target: 'lineCode', transform: 'direct' },
  ],
}

test('validateMapping accepts a complete mapping and counts transforms', () => {
  const result = validateMapping(mapping)
  assert.equal(result.ok, true)
  assert.deepEqual(result.errors, [])
  assert.deepEqual(result.warnings, [])
  assert.equal(result.summary.sourceFields, 4)
  assert.equal(result.summary.targetFields, 4)
  assert.equal(result.summary.rules, 4)
  assert.deepEqual(result.summary.transforms, { direct: 1, number: 1, date: 1, uppercase: 1 })
})

test('validateMapping reports missing field lists and rules', () => {
  const result = validateMapping({})
  assert.equal(result.ok, false)
  const codes = result.errors.map((error) => error.code)
  assert.ok(codes.includes('missing-field-list'))
  assert.ok(codes.includes('missing-rules'))

  const badTypes = validateMapping({ sourceFields: 'x', targetFields: [1, null], rules: [null] })
  assert.equal(badTypes.ok, false)
  assert.ok(badTypes.errors.some((error) => error.code === 'invalid-field-name'))
  assert.ok(badTypes.errors.some((error) => error.code === 'invalid-rule'))
})

test('validateMapping catches unknown transforms, undeclared fields, and duplicate targets', () => {
  const result = validateMapping({
    sourceFields: ['a', 'b'],
    targetFields: ['x', 'y'],
    rules: [
      { source: 'a', target: 'x', transform: 'direct' },
      { source: 'missing', target: 'y', transform: 'trim' },
      { source: 'b', target: 'x', transform: 'uppercase' },
    ],
  })
  const codes = result.errors.map((error) => error.code)
  assert.ok(codes.includes('unknown-source'))
  assert.ok(codes.includes('unknown-transform'))
  assert.ok(codes.includes('duplicate-target'))
  assert.equal(result.ok, false)
})

test('validateMapping warns about unused source and target fields', () => {
  const result = validateMapping({
    sourceFields: ['a', 'unused'],
    targetFields: ['x', 'never'],
    rules: [{ source: 'a', target: 'x', transform: 'direct' }],
  })
  assert.equal(result.ok, true)
  assert.deepEqual(result.warnings.map((warning) => warning.code).sort(), ['unmapped-target', 'unused-source'])
})

test('mapRecords applies direct, number, date, and uppercase transforms', () => {
  const result = mapRecords([
    { order_no: 'a-1', qty: '1,250', due_date: '2026-01-02', line: 'L1' },
  ], mapping)
  assert.equal(result.ok, true)
  assert.deepEqual(result.records, [{
    orderNo: 'A-1',
    quantity: 1250,
    dueDate: '2026-01-02T00:00:00.000Z',
    lineCode: 'L1',
  }])
  assert.deepEqual(result.errors, [])
  assert.equal(result.summary.mappedRows, 1)
})

test('mapRecords reports missing values and failed transforms without throwing', () => {
  const result = mapRecords([
    { order_no: 'A', qty: 'not-a-number', due_date: 'not-a-date', line: 'L1' },
    { order_no: '', qty: 2, due_date: '2026-01-02', line: 'L2' },
  ], mapping)
  assert.equal(result.ok, false)
  const codes = result.errors.map((error) => error.code)
  assert.ok(codes.includes('missing-value'))
  assert.ok(codes.includes('transform-error'))
  assert.equal(result.records.length, 2)
  assert.equal(result.records[0].quantity, null)
  assert.equal(result.records[0].dueDate, null)
  assert.equal(result.records[1].orderNo, null)
  assert.equal(result.errors[0].row, 1)
})

test('mapRecords skips invalid rows and keeps row numbers in errors', () => {
  const result = mapRecords([
    null,
    { order_no: 'A', qty: 1, due_date: '2026-01-02', line: 'L1' },
    { order_no: 'B', qty: 2, due_date: '2026-01-03', line: 'L2' },
  ], mapping)
  assert.equal(result.ok, false)
  assert.equal(result.records.length, 2)
  assert.equal(result.summary.inputRows, 3)
  assert.equal(result.summary.mappedRows, 2)
  assert.equal(result.errors[0].code, 'invalid-record')
  assert.equal(result.errors[0].row, 1)
  assert.equal(result.errors.length, 1)
})

test('mapRecords uses the first rule for a duplicate target but reports the mapping error', () => {
  const result = mapRecords([{ a: 'one', b: 'two' }], {
    sourceFields: ['a', 'b'],
    targetFields: ['x'],
    rules: [
      { source: 'a', target: 'x', transform: 'uppercase' },
      { source: 'b', target: 'x', transform: 'uppercase' },
    ],
  })
  assert.deepEqual(result.records, [{ x: 'ONE' }])
  assert.ok(result.mappingErrors.some((error) => error.code === 'duplicate-target'))
  assert.equal(result.ok, false)
})

test('summary reports row, field, transform, and error counts', () => {
  const result = mapRecords([null, { order_no: 'a', qty: '1', due_date: '2026-01-02', line: 'L' }], mapping)
  const stats = summary(
    [null, { order_no: 'a', qty: '1', due_date: '2026-01-02', line: 'L' }],
    mapping,
    result.errors,
  )
  assert.equal(stats.inputRows, 2)
  assert.equal(stats.mappedRows, 1)
  assert.equal(stats.fields, 4)
  assert.equal(stats.rules, 4)
  assert.equal(stats.transforms.uppercase, 1)
  assert.equal(stats.errors, 1)
  assert.equal(normalizeMapping(mapping).rules.length, 4)
})
