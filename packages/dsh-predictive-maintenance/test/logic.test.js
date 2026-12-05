import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_THRESHOLDS,
  normalizeThresholds,
  planMaintenance,
  scoreAsset,
} from '../lib/logic.js'

const at = (thresholds, ratio) => Object.fromEntries(
  Object.entries(thresholds).map(([key, pair]) => [key, pair.warn + (pair.critical - pair.warn) * ratio]),
)

const belowWarn = (thresholds, factor) => Object.fromEntries(
  Object.entries(thresholds).map(([key, pair]) => [key, pair.warn * factor]),
)

test('a healthy asset scores zero and lists no reasons', () => {
  const result = scoreAsset({
    id: 'A-1',
    runtimeHours: 0,
    cycles: 0,
    temperatureC: 0,
    vibrationMm: 0,
    lastServiceDays: 0,
  })
  assert.equal(result.score, 0)
  assert.equal(result.level, 'low')
  assert.deepEqual(result.reasons, [])
  assert.deepEqual(result.missing, [])
  assert.equal(result.summary.scored, 5)
})

test('an asset at every critical threshold scores 100 with five reasons', () => {
  const result = scoreAsset({ id: 'A-2', ...at(DEFAULT_THRESHOLDS, 1) })
  assert.equal(result.score, 100)
  assert.equal(result.level, 'critical')
  assert.equal(result.reasons.length, 5)
  assert.ok(result.reasons.every((reason) => reason.severity === 'critical'))
  assert.equal(result.reasons[0].points, 25)
})

test('an asset at every warning threshold scores 50', () => {
  const result = scoreAsset({ id: 'A-3', ...at(DEFAULT_THRESHOLDS, 0) })
  assert.equal(result.score, 50)
  assert.equal(result.level, 'high')
  assert.ok(result.reasons.every((reason) => reason.severity === 'warning'))
})

test('custom thresholds and missing metrics are handled without throwing', () => {
  const result = scoreAsset(
    { id: 'A-4', runtimeHours: 150, cycles: 'n/a', temperatureC: null, vibrationMm: 0, lastServiceDays: 0 },
    { runtimeHours: { warn: 100, critical: 200 } },
  )
  assert.equal(result.score, 19)
  assert.equal(result.level, 'low')
  assert.equal(result.reasons.length, 1)
  assert.equal(result.reasons[0].metric, 'runtimeHours')
  assert.deepEqual(result.missing, ['cycles', 'temperatureC'])
  assert.equal(result.summary.missing, 2)
})

test('a bare number is a critical threshold and malformed assets fall back safely', () => {
  assert.deepEqual(normalizeThresholds({ runtimeHours: 8000 }).runtimeHours, { warn: 6000, critical: 8000 })
  const result = scoreAsset({ runtimeHours: 8000 }, { runtimeHours: 8000 })
  assert.equal(result.score, 25)
  assert.equal(result.level, 'moderate')
  assert.equal(result.reasons[0].critical, 8000)

  const empty = scoreAsset(null)
  assert.equal(empty.id, 'unnamed-asset')
  assert.equal(empty.score, 0)
  assert.equal(empty.missing.length, 5)
})

test('planMaintenance sorts due items and filters by horizon', () => {
  const assets = [
    { id: 'healthy', runtimeHours: 0, cycles: 0, temperatureC: 0, vibrationMm: 0, lastServiceDays: 0 },
    { id: 'critical', ...at(DEFAULT_THRESHOLDS, 1) },
    { id: 'half', ...belowWarn(DEFAULT_THRESHOLDS, 0.5) },
    { id: 'warn', ...at(DEFAULT_THRESHOLDS, 0) },
  ]
  const plan = planMaintenance(assets, { horizonDays: 10 })
  assert.deepEqual(plan.items.map((item) => item.id), ['critical', 'warn'])
  assert.deepEqual(plan.items.map((item) => item.action), ['immediate', 'urgent'])
  assert.equal(plan.summary.assets, 4)
  assert.equal(plan.summary.included, 2)
  assert.equal(plan.summary.deferred, 1)
  assert.equal(plan.summary.monitor, 1)
  assert.equal(plan.summary.immediate, 1)
  assert.equal(plan.summary.urgent, 1)
  assert.equal(plan.summary.planned, 1)
  assert.ok(plan.items[0].recommendation.includes('inspect'))
})

test('planMaintenance uses a 30-day default horizon and includes the planned band', () => {
  const assets = [
    { id: 'half', ...belowWarn(DEFAULT_THRESHOLDS, 0.5) },
    { id: 'healthy', runtimeHours: 0, cycles: 0, temperatureC: 0, vibrationMm: 0, lastServiceDays: 0 },
  ]
  const plan = planMaintenance(assets)
  assert.equal(plan.horizonDays, 30)
  assert.deepEqual(plan.items.map((item) => item.id), ['half'])
  assert.equal(plan.items[0].action, 'planned')
  assert.equal(plan.items[0].dueInDays, 30)
  assert.equal(plan.items[0].topMetric, 'runtimeHours')
  assert.equal(plan.summary.monitor, 1)
})

test('planMaintenance reports invalid input and skips malformed assets', () => {
  const notArray = planMaintenance({ id: 'x' }, { horizonDays: -5 })
  assert.equal(notArray.horizonDays, 30)
  assert.deepEqual(notArray.items, [])
  assert.equal(notArray.warnings[0].code, 'invalid-assets')

  const mixed = planMaintenance([null, { id: 'ok', runtimeHours: 9000 }], { horizonDays: 0 })
  assert.equal(mixed.summary.assets, 2)
  assert.equal(mixed.summary.scored, 1)
  assert.equal(mixed.summary.incomplete, 1)
  assert.equal(mixed.warnings[0].code, 'invalid-asset')
  assert.equal(mixed.items.length, 0)
  assert.equal(mixed.summary.deferred, 1)
})
