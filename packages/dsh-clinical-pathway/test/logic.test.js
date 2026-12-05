import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkPathway,
  normalizeActual,
  normalizePathway,
  variance,
} from '../lib/logic.js'

const pathway = {
  name: 'Knee replacement',
  steps: [
    { id: 'admission', expectedDays: 0, required: true },
    { id: 'surgery', expectedDays: 1, required: true },
    { id: 'rehab', expectedDays: 3, required: true },
    { id: 'discharge', expectedDays: 5, required: true },
    { id: 'followup', expectedDays: 30, required: false },
  ],
}

const fullActual = {
  events: [
    { stepId: 'admission', day: 0 },
    { stepId: 'surgery', day: 1 },
    { stepId: 'rehab', day: 3 },
    { stepId: 'discharge', day: 6 },
  ],
}

test('a complete pathway reports completion, optional gap and lateness', () => {
  const result = checkPathway(pathway, fullActual)
  assert.equal(result.ok, true)
  assert.equal(result.total, 5)
  assert.deepEqual(result.completed, ['admission', 'surgery', 'rehab', 'discharge'])
  assert.deepEqual(result.missing, [])
  assert.deepEqual(result.optionalMissing, ['followup'])
  assert.deepEqual(result.unexpected, [])
  assert.deepEqual(result.orderIssues, [])
  assert.equal(result.late.length, 1)
  assert.deepEqual(result.late[0], { stepId: 'discharge', expectedDays: 5, actualDay: 6, deviationDays: 1 })
  assert.equal(result.completionRate, 80)
})

test('missing required steps block ok while a missing optional step does not', () => {
  const result = checkPathway(pathway, { events: [{ stepId: 'admission', day: 0 }, { stepId: 'surgery', day: 1 }] })
  assert.deepEqual(result.missing, ['rehab', 'discharge'])
  assert.deepEqual(result.optionalMissing, ['followup'])
  assert.equal(result.ok, false)
  assert.equal(result.completionRate, 40)
})

test('chronological order that contradicts pathway order is flagged', () => {
  const result = checkPathway(pathway, {
    events: [{ stepId: 'discharge', day: 2 }, { stepId: 'surgery', day: 3 }],
  })
  assert.equal(result.orderIssues.length, 1)
  assert.equal(result.orderIssues[0].stepId, 'surgery')
  assert.equal(result.orderIssues[0].afterStepId, 'discharge')
  assert.equal(result.orderIssues[0].day, 3)
  assert.equal(result.ok, false)
})

test('unknown steps are reported once and duplicates use the first usable event', () => {
  const result = checkPathway(pathway, {
    events: [
      { stepId: 'admission', day: null },
      { stepId: 'admission', day: 0 },
      { stepId: 'xray', day: 1 },
      { stepId: 'xray', day: 2 },
    ],
  })
  assert.deepEqual(result.completed, ['admission'])
  assert.deepEqual(result.unexpected, ['xray'])
  assert.equal(result.ok, false)
  assert.equal(result.orderIssues.length, 0)
})

test('empty pathways are complete by definition', () => {
  const result = checkPathway(null, null)
  assert.equal(result.total, 0)
  assert.equal(result.completionRate, 100)
  assert.equal(result.ok, true)
  assert.deepEqual(result.completed, [])
})

test('variance reports signed deviations, totals and reason placeholders', () => {
  const result = variance(pathway, {
    events: [
      { stepId: 'admission', day: 0 },
      { stepId: 'surgery', day: 1 },
      { stepId: 'rehab', day: 4 },
      { stepId: 'discharge', day: 4, reason: 'early discharge agreed' },
      { stepId: 'followup', day: 40, reason: 'patient travel' },
    ],
  }, { toleranceDays: 1 })
  assert.equal(result.toleranceDays, 1)
  assert.equal(result.delayed, 1)
  assert.equal(result.early, 0)
  assert.equal(result.onTime, 4)
  assert.equal(result.unexplained, 0)
  assert.equal(result.totalDeviationDays, 10)
  assert.equal(result.totalDelayDays, 11)
  assert.equal(result.missing.length, 0)
  const rehab = result.steps.find((step) => step.stepId === 'rehab')
  assert.equal(rehab.deviationDays, 1)
  assert.equal(rehab.status, 'on-time')
  const followup = result.steps.find((step) => step.stepId === 'followup')
  assert.equal(followup.status, 'delayed')
  assert.equal(followup.reason, 'patient travel')
  assert.equal(followup.reasonPlaceholder, null)
})

test('an unexplained delay gets a placeholder and is counted', () => {
  const result = variance(pathway, {
    events: [
      { stepId: 'surgery', day: 3 },
      { stepId: 'rehab', day: 2 },
    ],
  })
  const surgery = result.steps.find((step) => step.stepId === 'surgery')
  assert.equal(surgery.status, 'delayed')
  assert.equal(surgery.reasonRequired, true)
  assert.equal(surgery.reasonPlaceholder, '<variance reason not recorded>')
  const rehab = result.steps.find((step) => step.stepId === 'rehab')
  assert.equal(rehab.status, 'early')
  assert.equal(result.delayed, 1)
  assert.equal(result.early, 1)
  assert.equal(result.unexplained, 2)
  assert.deepEqual(result.missing, ['admission', 'discharge', 'followup'])
})

test('tolerance changes which deviations require a reason', () => {
  const actual = { events: [{ stepId: 'surgery', day: 3 }] }
  assert.equal(variance(pathway, actual).steps[0].status, 'delayed')
  assert.equal(variance(pathway, actual, { toleranceDays: 2 }).steps[0].status, 'on-time')
  assert.equal(variance(pathway, actual, { toleranceDays: -1 }).toleranceDays, 0)
})

test('variance on missing input is safe and reports gaps', () => {
  const result = variance(undefined, undefined)
  assert.equal(result.pathway, '')
  assert.deepEqual(result.steps, [])
  assert.deepEqual(result.missing, [])
  assert.equal(result.totalDeviationDays, 0)
  assert.equal(result.unexplained, 0)
})

test('normalizers drop bad entries and fill defaults', () => {
  const normalized = normalizePathway({
    steps: [
      null,
      { id: '' },
      { id: 'a', expectedDays: '2', required: false },
      { id: 'a', expectedDays: 5 },
      { id: 'b', expectedDays: -1 },
    ],
  })
  assert.deepEqual(normalized.steps, [
    { id: 'a', expectedDays: 2, required: false },
    { id: 'b', expectedDays: null, required: true },
  ])
  assert.equal(normalized.name, '')

  const actual = normalizeActual({
    events: [null, { day: 2 }, { stepId: 'a', day: 'x' }, { stepId: 'a', day: 1, reason: ' r ' }],
  })
  assert.equal(actual.events.length, 2)
  assert.equal(actual.events[0].day, null)
  assert.equal(actual.events[1].day, 1)
  assert.equal(actual.events[1].reason, 'r')
})
