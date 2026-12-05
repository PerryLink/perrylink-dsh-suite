import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeRace,
  normalizeRubric,
  planRace,
  scoreRace,
  summarizeRace,
} from '../lib/logic.js'

const race = {
  id: 'compare',
  task: 'Draft a launch note',
  models: [
    { name: 'alpha', cost: 3, quality: 8 },
    { name: 'beta', cost: 7, quality: 9 },
  ],
}

test('planRace expands one run per model when no prompts are given', () => {
  const plan = planRace(race)
  assert.equal(plan.modelCount, 2)
  assert.equal(plan.promptCount, 1)
  assert.equal(plan.runs.length, 2)
  assert.deepEqual(plan.runs.map((run) => run.model), ['alpha', 'beta'])
  assert.deepEqual(plan.runs.map((run) => run.prompt), ['Draft a launch note', 'Draft a launch note'])
  assert.equal(plan.estimatedCost, 10)
  assert.equal(plan.cheapestModel, 'alpha')
  assert.equal(plan.highestQualityModel, 'beta')
})

test('planRace cross-products models and prompts', () => {
  const plan = planRace({ ...race, prompts: ['short', 'long'] })
  assert.equal(plan.runs.length, 4)
  assert.deepEqual(plan.runs.map((run) => run.id), ['run-1-1', 'run-1-2', 'run-2-1', 'run-2-2'])
  assert.deepEqual(plan.runs.map((run) => run.promptIndex), [1, 2, 1, 2])
  assert.equal(plan.estimatedCost, 20)
})

test('normalizeRace is defensive about task, models, and prompts', () => {
  const normalized = normalizeRace({
    models: [
      { name: 'ok', cost: '2.5', quality: '7' },
      { cost: -4, quality: 'bad' },
      null,
    ],
    prompts: ['  ', 'valid'],
  })
  assert.equal(normalized.task, 'Untitled race')
  assert.equal(normalized.models.length, 2)
  assert.equal(normalized.models[0].cost, 2.5)
  assert.equal(normalized.models[0].quality, 7)
  assert.equal(normalized.models[1].name, 'model-2')
  assert.equal(normalized.models[1].cost, 0)
  assert.deepEqual(normalized.prompts, ['valid'])
  assert.deepEqual(normalizeRace(null).prompts, ['Untitled race'])
})

test('scoreRace applies weighted rubric and sorts highest first', () => {
  const result = scoreRace(race, [
    { model: 'alpha', scores: { quality: 8, latency: 5 } },
    { model: 'beta', scores: { quality: 6, latency: 10 } },
  ], {
    criteria: [
      { id: 'quality', weight: 0.6, max: 10 },
      { id: 'latency', weight: 0.4, max: 10 },
    ],
  })
  assert.deepEqual(result.ranking.map((item) => item.model), ['beta', 'alpha'])
  assert.deepEqual(result.ranking.map((item) => item.score), [76, 68])
  assert.equal(result.winner, 'beta')
  assert.deepEqual(result.ranking[1].breakdown, { quality: 8, latency: 5 })
})

test('scoreRace penalizes a missing criterion with zero', () => {
  const result = scoreRace(race, [
    { model: 'alpha', scores: { quality: 10 } },
  ], {
    criteria: [
      { id: 'quality', weight: 1, max: 10 },
      { id: 'latency', weight: 1, max: 10 },
    ],
  })
  assert.equal(result.ranking[0].score, 50)
})

test('scoreRace breaks ties by lower cost, then model name', () => {
  const tied = {
    task: 'tie',
    models: [
      { name: 'zeta', cost: 2, quality: 1 },
      { name: 'alpha', cost: 2, quality: 1 },
      { name: 'cheap', cost: 1, quality: 1 },
    ],
  }
  const result = scoreRace(tied, [
    { model: 'zeta', scores: { quality: 10 } },
    { model: 'alpha', scores: { quality: 10 } },
    { model: 'cheap', scores: { quality: 10 } },
  ])
  assert.deepEqual(result.ranking.map((item) => item.model), ['cheap', 'alpha', 'zeta'])
  assert.deepEqual(result.ranking.map((item) => item.rank), [1, 2, 3])
})

test('normalizeRubric infers criteria and rejects unusable weights', () => {
  const inferred = normalizeRubric(null, [{ scores: { speed: 5, cost: 3 } }])
  assert.deepEqual(inferred.map((item) => item.id), ['speed', 'cost'])
  assert.equal(inferred[0].weight, 1)
  assert.equal(inferred[0].max, 10)

  const fromWeights = normalizeRubric({ weights: { quality: 2, latency: 1 }, max: 5 })
  assert.deepEqual(fromWeights, [
    { id: 'quality', weight: 2, max: 5 },
    { id: 'latency', weight: 1, max: 5 },
  ])
  const fallback = normalizeRubric({ criteria: [{ id: 'x', weight: 0 }] }, [{ scores: { quality: 1 } }])
  assert.deepEqual(fallback, [{ id: 'quality', weight: 1, max: 10 }])
})

test('scoreRace is defensive about malformed results and unknown models', () => {
  const empty = scoreRace(race, null)
  assert.deepEqual(empty.ranking, [])
  assert.deepEqual(empty.missing, ['alpha', 'beta'])
  assert.equal(empty.winner, null)

  const unknown = scoreRace(race, [{ model: 'gamma', scores: { quality: 10 } }])
  assert.equal(unknown.ranking[0].model, 'gamma')
  assert.equal(unknown.ranking[0].cost, 0)
  assert.deepEqual(unknown.missing, ['alpha', 'beta'])
})

test('scoreRace clamps scores to the rubric range', () => {
  const result = scoreRace(race, [
    { model: 'alpha', scores: { quality: 99 } },
    { model: 'beta', scores: { quality: -5 } },
  ], { criteria: [{ id: 'quality', weight: 1, max: 10 }] })
  assert.equal(result.ranking[0].score, 100)
  assert.equal(result.ranking[1].score, 0)
})

test('summarizeRace reports winner, gap, ties, and model picks', () => {
  const score = scoreRace(race, [
    { model: 'alpha', scores: { quality: 8 } },
    { model: 'beta', scores: { quality: 10 } },
  ])
  const summary = summarizeRace(race, score)
  assert.equal(summary.winner.model, 'beta')
  assert.equal(summary.winner.score, 100)
  assert.equal(summary.runnerUp.model, 'alpha')
  assert.equal(summary.scoreGap, 20)
  assert.deepEqual(summary.tied, ['beta'])
  assert.equal(summary.runCount, 2)
  assert.equal(summary.cheapestModel, 'alpha')
  assert.equal(summary.highestQualityModel, 'beta')
  assert.match(summary.recommendation, /^beta ranks first/)
})

test('summarizeRace handles no evaluated results and exact ties', () => {
  const empty = summarizeRace(race, { ranking: [], missing: ['alpha'] })
  assert.equal(empty.winner, null)
  assert.equal(empty.scoreGap, null)
  assert.equal(empty.averageScore, null)
  assert.match(empty.recommendation, /No evaluated results/)

  const tied = summarizeRace(race, {
    ranking: [
      { rank: 1, model: 'alpha', score: 90, cost: 3, quality: 8 },
      { rank: 2, model: 'beta', score: 90, cost: 7, quality: 9 },
    ],
  })
  assert.deepEqual(tied.tied, ['alpha', 'beta'])
  assert.equal(tied.scoreGap, 0)
  assert.match(tied.recommendation, /tied with beta/)
})
