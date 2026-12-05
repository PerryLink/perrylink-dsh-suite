import test from 'node:test'
import assert from 'node:assert/strict'
import {
  costOf,
  normalizePolicy,
  record,
  requiredQuality,
  route,
  summarizeRecords,
} from '../lib/logic.js'

const policy = {
  default: 'mid',
  budget: 5,
  models: [
    { name: 'cheap', inputPer1k: 0.1, outputPer1k: 0.2, quality: 2 },
    { name: 'mid', inputPer1k: 0.5, outputPer1k: 1, quality: 4 },
    { name: 'premium', inputPer1k: 5, outputPer1k: 10, quality: 5 },
  ],
}

test('costOf prices input and output tokens per 1k', () => {
  const model = { inputPer1k: 0.5, outputPer1k: 1.5, quality: 3 }
  assert.equal(costOf(model, 2000, 1000), 2.5)
  assert.equal(costOf(model, 0, 0), 0)
  assert.equal(costOf(model, -100, Number.NaN), 0)
  assert.equal(costOf(null, 1000, 1000), 0)
})

test('normalizePolicy fills defaults and drops malformed models', () => {
  const normalized = normalizePolicy({
    default: ' mid ',
    budget: '2.5',
    models: [
      { name: 'a', inputPer1k: '0.2', outputPer1k: '0.4', quality: 9 },
      null,
      { quality: 0 },
    ],
  })
  assert.equal(normalized.default, 'mid')
  assert.equal(normalized.budget, 2.5)
  assert.equal(normalized.models.length, 2)
  assert.equal(normalized.models[0].quality, 5)
  assert.equal(normalized.models[1].name, 'model-2')
  assert.equal(normalized.models[1].quality, 1)

  const empty = normalizePolicy(null)
  assert.deepEqual(empty.models, [])
  assert.equal(empty.budget, null)
  assert.equal(normalizePolicy({ budget: null }).budget, null)
})

test('requiredQuality maps labels and numeric levels', () => {
  assert.equal(requiredQuality('low'), 2)
  assert.equal(requiredQuality('high'), 4)
  assert.equal(requiredQuality('critical'), 5)
  assert.equal(requiredQuality('4'), 4)
  assert.equal(requiredQuality(9), 5)
  assert.equal(requiredQuality(undefined), 3)
})

test('route picks the cheapest model that meets quality and budget', () => {
  const decision = route(policy, {
    tokensIn: 1000,
    tokensOut: 1000,
    complexity: 'high',
    budgetLeft: 4,
  })
  assert.equal(decision.model, 'mid')
  assert.equal(decision.estimatedCost, 1.5)
  assert.match(decision.reason, /quality 4/)
  assert.deepEqual(decision.alternatives.map((item) => item.model), ['cheap', 'premium'])
  assert.equal(decision.alternatives[1].withinBudget, false)
})

test('route relaxes quality when no candidate meets it but budget allows', () => {
  const decision = route(policy, {
    tokensIn: 1000,
    tokensOut: 1000,
    complexity: 'high',
    budgetLeft: 1,
  })
  assert.equal(decision.model, 'cheap')
  assert.equal(decision.estimatedCost, 0.3)
  assert.match(decision.reason, /best affordable quality 2/)
})

test('route reports a budget overrun when nothing is affordable', () => {
  const decision = route(policy, {
    tokensIn: 1000,
    tokensOut: 1000,
    complexity: 'medium',
    budgetLeft: 0.1,
  })
  assert.equal(decision.model, 'cheap')
  assert.match(decision.reason, /below the cheapest estimate/)
  assert.equal(decision.alternatives.every((item) => item.withinBudget === false), true)
})

test('route without a budget treats the call as uncapped', () => {
  const decision = route({ ...policy, budget: null }, {
    tokensIn: 1000,
    tokensOut: 1000,
    complexity: 'medium',
  })
  assert.equal(decision.model, 'mid')
  assert.equal(decision.alternatives.every((item) => item.withinBudget === true), true)
})

test('route with no configured models returns the default name safely', () => {
  const decision = route({ default: 'fallback', models: [] }, {
    tokensIn: 10,
    tokensOut: 10,
    complexity: 'low',
    budgetLeft: 1,
  })
  assert.equal(decision.model, 'fallback')
  assert.equal(decision.estimatedCost, 0)
  assert.match(decision.reason, /no models configured/)
  assert.deepEqual(decision.alternatives, [])
})

test('record appends immutably and summarizeRecords aggregates', () => {
  const first = record([], {
    ts: '2026-01-01T00:00:00.000Z',
    model: 'mid',
    tokensIn: 1000,
    tokensOut: 500,
    cost: 1,
  })
  assert.equal(first.length, 1)
  assert.equal(first[0].ts, '2026-01-01T00:00:00.000Z')

  const second = record(first, { model: '', tokensIn: -2, tokensOut: 'x', cost: Number.NaN })
  assert.equal(second.length, 2)
  assert.equal(first.length, 1)
  assert.equal(second[1].model, 'unknown')
  assert.equal(second[1].tokensIn, 0)
  assert.equal(second[1].tokensOut, 0)
  assert.equal(second[1].cost, 0)

  const summary = summarizeRecords([...second, { malformed: true, raw: '{' }])
  assert.equal(summary.total, 3)
  assert.equal(summary.malformed, 1)
  assert.equal(summary.cost, 1)
  assert.equal(summary.byModel[0].model, 'mid')
  assert.equal(summary.byModel[0].calls, 1)
  assert.equal(summary.byModel.some((item) => item.model === 'unknown'), true)
})
