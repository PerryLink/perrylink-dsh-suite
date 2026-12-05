/**
 * Pure rubric-grading logic: criterion validation, scoring sheets when no
 * scores are supplied, weighted aggregation when scores exist, and a short
 * feedback summary. No DSH imports and no filesystem access.
 *
 * A rubric is `{ criteria: [{ id, name, weight, maxScore, description }] }`.
 * A submission is `{ id, text, answers? }`.
 */

const LEVELS = [
  { minimum: 90, label: 'excellent' },
  { minimum: 80, label: 'good' },
  { minimum: 70, label: 'satisfactory' },
  { minimum: 60, label: 'pass' },
  { minimum: 0, label: 'fail' },
]

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function criteriaOf(rubric) {
  return isObject(rubric) && Array.isArray(rubric.criteria)
    ? rubric.criteria.filter((criterion) => isObject(criterion))
    : []
}

function normalizeCriterion(criterion, index) {
  const weight = Number(criterion.weight)
  const maxScore = Number(criterion.maxScore)
  return {
    id: text(criterion.id) || `C-${index + 1}`,
    name: text(criterion.name) || `Criterion ${index + 1}`,
    weight: Number.isFinite(weight) ? weight : 0,
    maxScore: Number.isFinite(maxScore) ? maxScore : 0,
    description: text(criterion.description),
  }
}

/** Fill rubric defaults without validating. Never throws. */
export function normalizeRubric(rubric) {
  return {
    id: text(rubric?.id) || 'unnamed-rubric',
    name: text(rubric?.name) || 'Unnamed rubric',
    criteria: criteriaOf(rubric).map(normalizeCriterion),
  }
}

/**
 * Validate a rubric and return normalized criteria plus machine-readable
 * errors and warnings. A criterion needs a unique id, positive weight, and
 * positive maxScore; name and description are recommended.
 */
export function validateRubric(rubric) {
  const raw = criteriaOf(rubric)
  const errors = []
  const warnings = []
  const criteria = []
  const seen = new Set()

  if (raw.length === 0) {
    errors.push({ code: 'no-criteria', message: 'Rubric has no criteria.' })
  }

  raw.forEach((criterion, index) => {
    const normalized = normalizeCriterion(criterion, index)
    criteria.push(normalized)

    if (!text(criterion.id)) {
      errors.push({
        code: 'missing-id',
        criterionId: normalized.id,
        message: `Criterion ${index + 1} has no id; using ${normalized.id}.`,
      })
    } else {
      const key = normalized.id.toLowerCase()
      if (seen.has(key)) {
        errors.push({
          code: 'duplicate-id',
          criterionId: normalized.id,
          message: `Duplicate criterion id: ${normalized.id}.`,
        })
      }
      seen.add(key)
    }

    if (!text(criterion.name)) {
      warnings.push({
        code: 'missing-name',
        criterionId: normalized.id,
        message: `Criterion ${normalized.id} has no name.`,
      })
    }
    if (!text(criterion.description)) {
      warnings.push({
        code: 'missing-description',
        criterionId: normalized.id,
        message: `Criterion ${normalized.id} has no description.`,
      })
    }

    const weight = Number(criterion.weight)
    if (!Number.isFinite(weight) || weight <= 0) {
      errors.push({
        code: 'invalid-weight',
        criterionId: normalized.id,
        message: `Criterion ${normalized.id} needs a positive numeric weight.`,
      })
    }
    const maxScore = Number(criterion.maxScore)
    if (!Number.isFinite(maxScore) || maxScore <= 0) {
      errors.push({
        code: 'invalid-max-score',
        criterionId: normalized.id,
        message: `Criterion ${normalized.id} needs a positive numeric maxScore.`,
      })
    }
  })

  const totalWeight = round2(criteria.reduce((sum, criterion) => sum + criterion.weight, 0))
  const maxTotal = round2(criteria.reduce(
    (sum, criterion) => sum + criterion.weight * criterion.maxScore,
    0,
  ))

  return {
    id: text(rubric?.id) || 'unnamed-rubric',
    name: text(rubric?.name) || 'Unnamed rubric',
    valid: errors.length === 0,
    criteria,
    errors,
    warnings,
    totalWeight,
    maxTotal,
  }
}

function parseScores(scores) {
  const map = new Map()
  if (Array.isArray(scores)) {
    for (const item of scores) {
      if (!isObject(item)) continue
      const id = text(item.id) || text(item.criterionId) || text(item.criterion)
      if (!id) continue
      map.set(id.toLowerCase(), {
        id,
        score: item.score,
        comment: text(item.comment) || text(item.note),
      })
    }
  } else if (isObject(scores)) {
    for (const [id, value] of Object.entries(scores)) {
      if (!id.trim()) continue
      if (isObject(value)) {
        map.set(id.toLowerCase(), {
          id,
          score: value.score,
          comment: text(value.comment) || text(value.note),
        })
      } else {
        map.set(id.toLowerCase(), { id, score: value, comment: '' })
      }
    }
  }
  return map
}

function usableCriteria(validation) {
  const usable = []
  const seen = new Set()
  for (const criterion of validation.criteria) {
    if (!(criterion.weight > 0) || !(criterion.maxScore > 0)) continue
    const key = criterion.id.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    usable.push(criterion)
  }
  return usable
}

function levelFor(percentage) {
  if (!Number.isFinite(percentage)) return null
  return LEVELS.find((level) => percentage >= level.minimum)?.label ?? 'fail'
}

function formattedAnswer(answer) {
  if (typeof answer === 'string') return answer
  try {
    return JSON.stringify(answer)
  } catch {
    return String(answer)
  }
}

/**
 * Grade a submission. With scores (an id→score map or an array of
 * `{ id, score, comment }`), scores are clamped to each criterion's maxScore
 * and aggregated as Σ(score × weight) / Σ(maxScore × weight) × 100. Without
 * usable scores, returns a pending scoring sheet with `graded: false`.
 */
export function gradeSubmission(submission, rubric, scores) {
  const sub = isObject(submission) ? submission : {}
  const submissionId = text(sub.id) || 'submission'
  const submissionText = typeof sub.text === 'string' ? sub.text : ''
  const answers = isObject(sub.answers) ? sub.answers : undefined
  const validation = validateRubric(rubric)
  const criteria = usableCriteria(validation)
  const scoreMap = parseScores(scores)
  const scoresProvided = scores !== undefined && scores !== null

  const byCriterion = criteria.map((criterion) => {
    const entry = scoreMap.get(criterion.id.toLowerCase())
    const row = {
      id: criterion.id,
      name: criterion.name,
      weight: criterion.weight,
      maxScore: criterion.maxScore,
      score: null,
      weighted: null,
      status: 'pending',
      comment: entry?.comment ?? '',
    }
    if (answers) {
      const answer = answers[criterion.id] ?? answers[criterion.id.toLowerCase()]
      if (answer !== undefined) row.answer = formattedAnswer(answer)
    }
    if (entry && entry.score !== undefined && entry.score !== null && entry.score !== '') {
      const numeric = Number(entry.score)
      if (!Number.isFinite(numeric)) {
        row.status = 'invalid-score'
      } else {
        const clamped = clamp(numeric, 0, criterion.maxScore)
        row.score = round2(clamped)
        row.weighted = round2(clamped * criterion.weight)
        row.status = clamped === numeric ? 'scored' : 'clamped'
      }
    }
    return row
  })

  const known = new Set(criteria.map((criterion) => criterion.id.toLowerCase()))
  const ignoredScores = [...scoreMap.values()]
    .filter((entry) => !known.has(entry.id.toLowerCase()))
    .map((entry) => entry.id)

  const scoredRows = byCriterion.filter((row) => row.score !== null)
  const graded = scoresProvided && scoredRows.length > 0
  const weightedEarned = scoredRows.reduce((sum, row) => sum + row.weighted, 0)
  const weightedPossible = scoredRows.reduce((sum, row) => sum + row.maxScore * row.weight, 0)
  const percentage = graded && weightedPossible > 0
    ? round2((weightedEarned / weightedPossible) * 100)
    : null
  const pending = byCriterion
    .filter((row) => row.score === null)
    .map((row) => row.id)
  const complete = graded && pending.length === 0
  const warnings = validation.warnings.map((warning) => warning.message)
  if (!submissionText.trim() && !answers) {
    warnings.push('Submission text is empty and no answers were supplied.')
  }

  const result = {
    submissionId,
    graded,
    complete,
    percentage,
    level: percentage === null ? null : levelFor(percentage),
    totalScore: graded ? round2(weightedEarned) : null,
    maxTotal: graded ? round2(weightedPossible) : null,
    criteriaCount: criteria.length,
    scoredCriteria: scoredRows.length,
    totalWeight: round2(criteria.reduce((sum, criterion) => sum + criterion.weight, 0)),
    pending,
    byCriterion,
    ignoredScores,
    rubricErrors: validation.errors,
    warnings,
  }
  result.feedbackSummary = feedbackSummary(result)
  return result
}

/**
 * Short human-readable feedback for a `gradeSubmission` result. Works for both
 * graded and ungraded results and never throws on malformed input.
 */
export function feedbackSummary(result) {
  const value = isObject(result) ? result : {}
  const submissionId = text(value.submissionId) || 'submission'
  const pending = Array.isArray(value.pending) ? value.pending.filter((id) => typeof id === 'string') : []
  const rows = Array.isArray(value.byCriterion) ? value.byCriterion.filter(isObject) : []
  const clamped = rows.filter((row) => row.status === 'clamped')
    .map((row) => `${row.id} (${row.score}/${row.maxScore})`)
  const invalid = rows.filter((row) => row.status === 'invalid-score').map((row) => row.id)

  if (!value.graded) {
    const parts = [`Submission "${submissionId}" has not been graded yet.`]
    if (pending.length > 0) parts.push(`${pending.length} criterion/criteria await scoring: ${pending.join(', ')}.`)
    else parts.push('No usable scores were supplied.')
    if (invalid.length > 0) parts.push(`Invalid scores: ${invalid.join(', ')}.`)
    return parts.join(' ')
  }

  const parts = [
    `Submission "${submissionId}": ${value.percentage}/100 (${value.level ?? 'ungraded'}).`,
    `${value.scoredCriteria}/${value.criteriaCount} criteria scored; weighted points ${value.totalScore}/${value.maxTotal}.`,
  ]
  if (pending.length > 0) parts.push(`Pending: ${pending.join(', ')}.`)
  if (clamped.length > 0) parts.push(`Clamped to the maximum: ${clamped.join(', ')}.`)
  if (invalid.length > 0) parts.push(`Invalid scores: ${invalid.join(', ')}.`)
  return parts.join(' ')
}
