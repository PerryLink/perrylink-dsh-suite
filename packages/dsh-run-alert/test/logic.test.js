import test from 'node:test'
import assert from 'node:assert/strict'
import { alertSummary, checkAlerts, normalizeRules } from '../lib/logic.js'

const rules = {
  rules: [
    { id: 'fail-rate', metric: 'failureRate', op: '>', threshold: 0.2, window: 3 },
    { id: 'cost', metric: 'cost', op: '>=', threshold: 5 },
    { id: 'latency-low', metric: 'durationMs', op: '<', threshold: 100, window: 2 },
    { id: 'tokens', metric: 'tokens', op: '>', threshold: 1000 },
  ],
}

test('normalizeRules keeps valid rules and fills the default window', () => {
  const { rules: valid, invalid } = normalizeRules({
    rules: [
      { id: 'a', metric: 'failureRate', op: '>', threshold: '0.1' },
      { id: 'b', metric: 'bogus', op: '>', threshold: 1 },
      { id: 'c', metric: 'cost', op: '~', threshold: 1 },
      { id: 'd', metric: 'cost', op: '>', threshold: 'x' },
      { id: 'e', metric: 'cost', op: '>', threshold: 1, window: 0 },
      null,
    ],
  })
  assert.deepEqual(valid, [{ id: 'a', metric: 'failureRate', op: '>', threshold: 0.1, window: 1 }])
  assert.equal(invalid.length, 5)
  assert.match(invalid[0].reason, /unknown metric/)
  assert.match(invalid[1].reason, /unknown op/)
  assert.match(invalid[2].reason, /threshold/)
  assert.match(invalid[3].reason, /window/)
  assert.match(invalid[4].reason, /rule must be an object/)
})

test('normalizeRules reports duplicate ids and a non-array rules field', () => {
  const duplicate = normalizeRules({
    rules: [
      { id: 'same', metric: 'cost', op: '>', threshold: 1 },
      { id: 'same', metric: 'cost', op: '>', threshold: 2 },
    ],
  })
  assert.equal(duplicate.rules.length, 1)
  assert.equal(duplicate.invalid.length, 1)
  assert.match(duplicate.invalid[0].reason, /duplicate rule id/)
  assert.match(normalizeRules({ rules: 'nope' }).invalid[0].reason, /rules must be an array/)
  assert.deepEqual(normalizeRules(null), { rules: [], invalid: [] })
})

test('checkAlerts triggers on >, >=, and <', () => {
  const result = checkAlerts(rules, {
    failureRate: 0.3,
    cost: 5,
    durationMs: 50,
    tokens: 2000,
  })
  assert.equal(result.checked, 4)
  assert.equal(result.triggered.length, 4)
  assert.deepEqual(result.untriggered, [])
  assert.deepEqual(result.triggered.map((entry) => entry.id), ['fail-rate', 'cost', 'latency-low', 'tokens'])
  assert.equal(result.triggered[1].value, 5)
  assert.equal(result.triggered[1].reason, '5 >= 5')
})

test('checkAlerts explains every untriggered rule with values', () => {
  const result = checkAlerts(rules, {
    failureRate: 0.1,
    cost: 4,
    durationMs: 200,
    tokens: 500,
  })
  assert.equal(result.triggered.length, 0)
  const reasons = Object.fromEntries(result.untriggered.map((entry) => [entry.id, entry.reason]))
  assert.equal(reasons['fail-rate'], '0.1 <= 0.2')
  assert.equal(reasons.cost, '4 < 5')
  assert.equal(reasons['latency-low'], '200 >= 100')
  assert.equal(reasons.tokens, '500 <= 1000')
})

test('checkAlerts treats boundaries correctly', () => {
  const boundary = {
    rules: [
      { id: 'gt', metric: 'failureRate', op: '>', threshold: 0.5 },
      { id: 'gte', metric: 'failureRate', op: '>=', threshold: 0.5 },
      { id: 'lt', metric: 'failureRate', op: '<', threshold: 0.5 },
    ],
  }
  const result = checkAlerts(boundary, { failureRate: 0.5 })
  assert.deepEqual(result.triggered.map((entry) => entry.id), ['gte'])
  assert.equal(result.untriggered.length, 2)
})

test('checkAlerts averages the last N samples for a windowed rule', () => {
  const rule = { rules: [{ id: 'tokens', metric: 'tokens', op: '>', threshold: 300, window: 2 }] }
  const result = checkAlerts(rule, { tokens: [100, 200, 300, 400] })
  assert.equal(result.triggered.length, 1)
  assert.equal(result.triggered[0].value, 350)
  assert.equal(result.triggered[0].samples, 2)
  assert.match(result.triggered[0].reason, /mean of last 2 samples/)
})

test('checkAlerts accepts wrapped metrics and alternate value forms', () => {
  const costRule = { rules: [{ id: 'cost', metric: 'cost', op: '>', threshold: 5 }] }
  assert.equal(checkAlerts(costRule, { metrics: { cost: 6 } }).triggered.length, 1)
  assert.equal(checkAlerts(costRule, { cost: { value: 7 } }).triggered.length, 1)
  assert.equal(checkAlerts(costRule, { cost: '6' }).triggered.length, 1)
  assert.equal(checkAlerts(costRule, { cost: { values: [1, 9] } }).triggered[0].value, 9)
  assert.equal(checkAlerts(costRule, { cost: { samples: [9] } }).triggered.length, 1)
})

test('checkAlerts reports missing and non-numeric metrics without throwing', () => {
  const missing = checkAlerts(rules, {})
  assert.equal(missing.triggered.length, 0)
  assert.equal(missing.untriggered.length, 4)
  assert.ok(missing.untriggered.every((entry) => entry.value === null && entry.samples === 0))
  assert.match(missing.untriggered[0].reason, /is missing/)

  const malformed = checkAlerts(rules, { failureRate: 'high', cost: {}, durationMs: [], tokens: [null] })
  assert.equal(malformed.triggered.length, 0)
  assert.equal(malformed.untriggered.length, 4)
  assert.match(malformed.untriggered[0].reason, /not numeric/)
  assert.match(malformed.untriggered[2].reason, /no numeric samples/)

  assert.equal(checkAlerts(null, null).total, 0)
})

test('checkAlerts passes invalid rules through', () => {
  const result = checkAlerts({
    rules: [
      { id: 'good', metric: 'cost', op: '>', threshold: 1 },
      { id: 'bad', metric: 'latency', op: '>', threshold: 1 },
    ],
  }, { cost: 2 })
  assert.equal(result.checked, 1)
  assert.equal(result.total, 2)
  assert.equal(result.triggered.length, 1)
  assert.equal(result.invalid.length, 1)
})

test('alertSummary counts by metric and builds a headline', () => {
  const result = checkAlerts({
    rules: [
      { id: 'fail', metric: 'failureRate', op: '>', threshold: 0.2 },
      { id: 'cost', metric: 'cost', op: '>', threshold: 5 },
      { id: 'bad', metric: 'nope', op: '>', threshold: 1 },
    ],
  }, { failureRate: 0.5, cost: 1 })
  const summary = alertSummary(result)
  assert.equal(summary.total, 3)
  assert.equal(summary.triggered, 1)
  assert.equal(summary.untriggered, 1)
  assert.equal(summary.invalid, 1)
  assert.equal(summary.ok, false)
  assert.deepEqual(summary.byMetric.failureRate, { triggered: 1, untriggered: 0 })
  assert.deepEqual(summary.byMetric.cost, { triggered: 0, untriggered: 1 })
  assert.match(summary.headline, /1 of 3 alerts triggered/)
  assert.match(summary.headline, /1 invalid rule/)

  const empty = alertSummary(null)
  assert.deepEqual(empty.byMetric, {
    failureRate: { triggered: 0, untriggered: 0 },
    cost: { triggered: 0, untriggered: 0 },
    durationMs: { triggered: 0, untriggered: 0 },
    tokens: { triggered: 0, untriggered: 0 },
  })
  assert.equal(empty.ok, true)
  assert.equal(empty.headline, '0 of 0 alerts triggered')
})
