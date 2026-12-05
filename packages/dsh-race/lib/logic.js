/**
 * Pure multi-model race logic: run planning, weighted rubric scoring, and
 * summary. No DSH imports and no filesystem access.
 *
 * Race shape:
 *   { task, models: [{ name, cost, quality }], prompts?: [string] }
 */

function asString(value) {
  return typeof value === 'string' ? value : String(value ?? '')
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function finiteNumber(value, fallback) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

export function normalizeRace(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const task = asString(source.task).trim() || 'Untitled race'
  const rawModels = Array.isArray(source.models) ? source.models : []
  const models = rawModels
    .filter((model) => model && typeof model === 'object' && !Array.isArray(model))
    .map((model, index) => {
      const cost = finiteNumber(model.cost, 0)
      return {
        name: asString(model.name).trim() || `model-${index + 1}`,
        cost: cost >= 0 ? cost : 0,
        quality: finiteNumber(model.quality, 0),
      }
    })
  const rawPrompts = Array.isArray(source.prompts)
    ? source.prompts
    : typeof source.prompts === 'string'
      ? [source.prompts]
      : []
  let prompts = rawPrompts.map((prompt) => asString(prompt).trim()).filter(Boolean)
  if (prompts.length === 0) prompts = [task]
  return {
    id: asString(source.id).trim(),
    task,
    models,
    prompts,
  }
}

function pickCheapest(models) {
  if (models.length === 0) return null
  return models
    .slice()
    .sort((a, b) => (a.cost - b.cost) || (b.quality - a.quality) || a.name.localeCompare(b.name))[0].name
}

function pickHighestQuality(models) {
  if (models.length === 0) return null
  return models
    .slice()
    .sort((a, b) => (b.quality - a.quality) || (a.cost - b.cost) || a.name.localeCompare(b.name))[0].name
}

/**
 * Expand a race into one run per model × prompt. `cost` is copied per run, so
 * `estimatedCost` is the sum over all planned runs.
 */
export function planRace(input) {
  const race = normalizeRace(input)
  const runs = []
  for (const [modelIndex, model] of race.models.entries()) {
    for (const [promptIndex, prompt] of race.prompts.entries()) {
      runs.push({
        id: `run-${modelIndex + 1}-${promptIndex + 1}`,
        model: model.name,
        modelIndex: modelIndex + 1,
        prompt,
        promptIndex: promptIndex + 1,
        cost: model.cost,
        quality: model.quality,
      })
    }
  }
  return {
    id: race.id,
    task: race.task,
    models: race.models.map((model) => ({ ...model })),
    prompts: [...race.prompts],
    modelCount: race.models.length,
    promptCount: race.prompts.length,
    runs,
    estimatedCost: round(runs.reduce((total, run) => total + run.cost, 0), 6),
    cheapestModel: pickCheapest(race.models),
    highestQualityModel: pickHighestQuality(race.models),
  }
}

function validateCriterion(criterion) {
  if (!criterion || typeof criterion !== 'object') return null
  const id = asString(criterion.id).trim()
  const weight = finiteNumber(criterion.weight, 0)
  const max = finiteNumber(criterion.max, 10)
  if (!id || weight <= 0 || max <= 0) return null
  return { id, weight, max }
}

function defaultCriteria(results) {
  const ids = []
  for (const result of results) {
    if (!result.scores || typeof result.scores !== 'object') continue
    for (const key of Object.keys(result.scores)) {
      if (!ids.includes(key)) ids.push(key)
    }
  }
  const chosen = ids.length > 0 ? ids : ['quality']
  return chosen.map((id) => ({ id, weight: 1, max: 10 }))
}

/**
 * Normalize a rubric. Accepts `{ criteria: [{ id, weight, max }] }` or
 * `{ weights: { criterion: weight }, max? }`. With no usable rubric, criteria
 * are inferred from the score keys of the results (weight 1, max 10).
 */
export function normalizeRubric(rubric, results = []) {
  const source = rubric && typeof rubric === 'object' && !Array.isArray(rubric) ? rubric : {}
  let criteria = []
  if (Array.isArray(source.criteria)) {
    criteria = source.criteria.map(validateCriterion).filter(Boolean)
  } else if (source.weights && typeof source.weights === 'object') {
    criteria = Object.entries(source.weights)
      .map(([id, weight]) => validateCriterion({ id, weight, max: source.max ?? 10 }))
      .filter(Boolean)
  }
  if (criteria.length === 0) return defaultCriteria(results)
  const seen = new Set()
  return criteria.filter((criterion) => {
    if (seen.has(criterion.id)) return false
    seen.add(criterion.id)
    return true
  })
}

/**
 * Score results against a weighted rubric. Each result is
 * `{ model, scores: { criterion: number } }`. Missing or non-numeric scores
 * count as zero. Ties break by lower model cost, then model name.
 */
export function scoreRace(raceInput, resultsInput, rubricInput) {
  const race = normalizeRace(raceInput)
  const rawResults = Array.isArray(resultsInput)
    ? resultsInput
    : Array.isArray(resultsInput?.results)
      ? resultsInput.results
      : []
  const results = rawResults
    .filter((result) => result && typeof result === 'object' && !Array.isArray(result))
    .map((result) => ({
      model: asString(result.model ?? result.name).trim(),
      scores: result.scores && typeof result.scores === 'object' ? result.scores : {},
    }))
  const rubric = normalizeRubric(rubricInput, results)
  const totalWeight = rubric.reduce((total, criterion) => total + criterion.weight, 0)
  const modelByName = new Map(race.models.map((model) => [model.name, model]))
  const seen = new Set()
  const ranking = []
  for (const result of results) {
    if (!result.model || seen.has(result.model)) continue
    seen.add(result.model)
    const model = modelByName.get(result.model) ?? { name: result.model, cost: 0, quality: 0 }
    const breakdown = {}
    let weighted = 0
    for (const criterion of rubric) {
      const score = finiteNumber(result.scores[criterion.id], 0)
      const clamped = Math.min(criterion.max, Math.max(0, score))
      breakdown[criterion.id] = clamped
      weighted += (clamped / criterion.max) * criterion.weight
    }
    ranking.push({
      model: result.model,
      score: totalWeight > 0 ? round((weighted / totalWeight) * 100, 2) : 0,
      breakdown,
      cost: model.cost,
      quality: model.quality,
    })
  }
  ranking.sort((a, b) => (b.score - a.score) || (a.cost - b.cost) || a.model.localeCompare(b.model))
  const ordered = ranking.map((item, index) => ({ rank: index + 1, ...item }))
  const evaluated = new Set(ordered.map((item) => item.model))
  return {
    task: race.task,
    rubric: rubric.map((criterion) => ({ ...criterion })),
    ranking: ordered,
    winner: ordered[0]?.model ?? null,
    evaluated: ordered.length,
    missing: race.models.filter((model) => !evaluated.has(model.name)).map((model) => model.name),
  }
}

function modelSummary(item) {
  return item
    ? { model: item.model, score: item.score, cost: item.cost, quality: item.quality }
    : null
}

/**
 * Summarize a score result: winner, gap to runner-up, tied winners, cheapest
 * and highest-quality models, and a one-line recommendation.
 */
export function summarizeRace(raceInput, scoreInput) {
  const race = normalizeRace(raceInput)
  const ranking = Array.isArray(scoreInput?.ranking) ? scoreInput.ranking.slice() : []
  const winner = ranking[0] ?? null
  const runnerUp = ranking[1] ?? null
  const tied = winner
    ? ranking.filter((item) => item.score === winner.score).map((item) => item.model)
    : []
  const averageScore = ranking.length > 0
    ? round(ranking.reduce((total, item) => total + finiteNumber(item.score, 0), 0) / ranking.length, 2)
    : null
  return {
    task: race.task,
    modelCount: race.models.length,
    promptCount: race.prompts.length,
    runCount: race.models.length * race.prompts.length,
    evaluated: ranking.length,
    winner: modelSummary(winner),
    runnerUp: modelSummary(runnerUp),
    scoreGap: winner && runnerUp ? round(winner.score - runnerUp.score, 2) : null,
    tied,
    averageScore,
    missing: Array.isArray(scoreInput?.missing) ? [...scoreInput.missing] : race.models.map((model) => model.name),
    cheapestModel: pickCheapest(race.models),
    highestQualityModel: pickHighestQuality(race.models),
    recommendation: winner
      ? `${winner.model} ranks first at ${winner.score}/100${tied.length > 1 ? ` (tied with ${tied.filter((name) => name !== winner.model).join(', ')})` : ''}.`
      : 'No evaluated results; nothing to recommend.',
  }
}
