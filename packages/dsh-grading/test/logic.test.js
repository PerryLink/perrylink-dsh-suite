import test from 'node:test'
import assert from 'node:assert/strict'
import {
  feedbackSummary,
  gradeSubmission,
  normalizeRubric,
  validateRubric,
} from '../lib/logic.js'

const rubric = {
  id: 'R-1',
  name: 'Essay rubric',
  criteria: [
    { id: 'C1', name: 'Thesis', weight: 2, maxScore: 10, description: 'Clear thesis.' },
    { id: 'C2', name: 'Evidence', weight: 1, maxScore: 5, description: 'Uses evidence.' },
  ],
}

const submission = { id: 'S-1', text: 'A short essay.' }

test('validateRubric accepts a complete rubric and reports totals', () => {
  const result = validateRubric(rubric)
  assert.equal(result.valid, true)
  assert.equal(result.errors.length, 0)
  assert.equal(result.warnings.length, 0)
  assert.equal(result.totalWeight, 3)
  assert.equal(result.maxTotal, 25)
  assert.equal(result.criteria[0].id, 'C1')
})

test('validateRubric flags duplicate ids, missing ids, and empty rubrics', () => {
  const empty = validateRubric({})
  assert.equal(empty.valid, false)
  assert.equal(empty.errors[0].code, 'no-criteria')
  const duplicate = validateRubric({
    criteria: [
      { id: 'C1', name: 'A', weight: 1, maxScore: 1 },
      { id: 'c1', name: 'B', weight: 1, maxScore: 1, description: 'x' },
    ],
  })
  assert.equal(duplicate.errors.some((error) => error.code === 'duplicate-id'), true)
  const missing = validateRubric({ criteria: [{ name: 'A', weight: 1, maxScore: 1 }] })
  assert.equal(missing.errors.some((error) => error.code === 'missing-id'), true)
})

test('validateRubric flags invalid weights and max scores', () => {
  const result = validateRubric({
    criteria: [
      { id: 'A', name: 'A', weight: 0, maxScore: 10, description: 'x' },
      { id: 'B', name: 'B', weight: 1, maxScore: 'many', description: 'x' },
    ],
  })
  assert.equal(result.valid, false)
  assert.equal(result.errors.some((error) => error.code === 'invalid-weight'), true)
  assert.equal(result.errors.some((error) => error.code === 'invalid-max-score'), true)
  assert.equal(result.criteria[0].weight, 0)
  assert.equal(result.criteria[1].maxScore, 0)
})

test('normalizeRubric fills defaults without throwing', () => {
  const normalized = normalizeRubric({ criteria: [{ weight: 1, maxScore: 2 }] })
  assert.equal(normalized.id, 'unnamed-rubric')
  assert.equal(normalized.criteria[0].id, 'C-1')
  assert.equal(normalized.criteria[0].name, 'Criterion 1')
  assert.deepEqual(normalizeRubric(null).criteria, [])
})

test('gradeSubmission aggregates a score map with weights', () => {
  const result = gradeSubmission(submission, rubric, { C1: 8, C2: 3 })
  assert.equal(result.graded, true)
  assert.equal(result.complete, true)
  assert.equal(result.percentage, 76)
  assert.equal(result.totalScore, 19)
  assert.equal(result.maxTotal, 25)
  assert.equal(result.level, 'satisfactory')
  assert.equal(result.feedbackSummary.includes('76/100'), true)
})

test('gradeSubmission accepts an array of scores with comments', () => {
  const result = gradeSubmission(submission, rubric, [
    { id: 'C1', score: 10, comment: 'Strong thesis.' },
    { criterionId: 'C2', score: 5, comment: 'Good evidence.' },
  ])
  assert.equal(result.percentage, 100)
  assert.equal(result.level, 'excellent')
  assert.equal(result.byCriterion[0].comment, 'Strong thesis.')
  assert.equal(result.byCriterion[1].score, 5)
})

test('gradeSubmission clamps out-of-range scores', () => {
  const result = gradeSubmission(submission, rubric, { C1: 12, C2: -1 })
  assert.equal(result.byCriterion[0].status, 'clamped')
  assert.equal(result.byCriterion[0].score, 10)
  assert.equal(result.byCriterion[1].score, 0)
  assert.equal(result.percentage, 80)
  assert.equal(result.feedbackSummary.includes('Clamped'), true)
})

test('gradeSubmission computes over scored criteria when scores are incomplete', () => {
  const result = gradeSubmission(submission, rubric, { C1: 8 })
  assert.equal(result.graded, true)
  assert.equal(result.complete, false)
  assert.equal(result.percentage, 80)
  assert.deepEqual(result.pending, ['C2'])
  assert.equal(result.scoredCriteria, 1)
})

test('gradeSubmission returns a pending scoring sheet without scores', () => {
  const result = gradeSubmission(submission, rubric)
  assert.equal(result.graded, false)
  assert.equal(result.complete, false)
  assert.equal(result.percentage, null)
  assert.equal(result.level, null)
  assert.equal(result.byCriterion.length, 2)
  assert.equal(result.byCriterion.every((row) => row.status === 'pending'), true)
  assert.deepEqual(result.pending, ['C1', 'C2'])
  assert.match(result.feedbackSummary, /not been graded/)
})

test('gradeSubmission reports invalid and unknown scores', () => {
  const result = gradeSubmission(submission, rubric, { C1: 'abc', C2: 3, C9: 4 })
  assert.equal(result.byCriterion[0].status, 'invalid-score')
  assert.equal(result.graded, true)
  assert.equal(result.percentage, 60)
  assert.deepEqual(result.pending, ['C1'])
  assert.deepEqual(result.ignoredScores, ['C9'])
  assert.equal(result.feedbackSummary.includes('Invalid scores: C1'), true)
})

test('gradeSubmission maps answers onto criteria and warns on a truly empty submission', () => {
  const result = gradeSubmission({
    id: 'S-2',
    text: '',
    answers: { C1: 'My thesis', C2: { bullets: ['a', 'b'] } },
  }, rubric)
  assert.equal(result.byCriterion[0].answer, 'My thesis')
  assert.equal(result.byCriterion[1].answer, '{"bullets":["a","b"]}')
  assert.equal(result.warnings.some((warning) => warning.includes('empty')), false)
  const empty = gradeSubmission({ id: 'S-3', text: '' }, rubric)
  assert.equal(empty.warnings.some((warning) => warning.includes('empty')), true)
})

test('gradeSubmission and feedbackSummary tolerate malformed input', () => {
  const result = gradeSubmission(null, null)
  assert.equal(result.submissionId, 'submission')
  assert.equal(result.graded, false)
  assert.equal(result.criteriaCount, 0)
  assert.equal(result.percentage, null)
  assert.equal(result.rubricErrors[0].code, 'no-criteria')
  assert.equal(typeof feedbackSummary(null), 'string')
  assert.equal(feedbackSummary(result).includes('not been graded'), true)
})
