/**
 * Pure model-routing and cost logic. No DSH imports, so `node --test` can run
 * it without an installed Harness.
 *
 * A policy is `{ default, budget, models: [{ name, inputPer1k, outputPer1k,
 * quality }] }`. Prices are per 1,000 tokens in the policy's own currency; the
 * router never assumes a currency.
 */

export const DEFAULT_POLICY = Object.freeze({
  version: 1,
  default: '',
  budget: null,
  models: [],
})

const QUALITY_BY_LABEL = Object.freeze({
  trivial: 1,
  minimal: 1,
  low: 2,
  basic: 2,
  medium: 3,
  balanced: 3,
  standard: 3,
  high: 4,
  premium: 4,
  complex: 4,
  critical: 5,
  max: 5,
  maximum: 5,
})

const QUALITY_MIN = 1
const QUALITY_MAX = 5
const EPSILON = 1e-9

function toRate(value) {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : 0
}

function toTokens(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : 0
}

function toCost(value) {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : 0
}

function optionalBudget(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

export function clampQuality(value) {
  const number = Math.round(Number(value))
  if (!Number.isFinite(number)) return 3
  return Math.min(QUALITY_MAX, Math.max(QUALITY_MIN, number))
}

export function roundCost(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.round((number + Number.EPSILON) * 1e6) / 1e6
}

/** Normalize a policy; malformed entries are dropped rather than throwing. */
export function normalizePolicy(input) {
  const policy = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const models = Array.isArray(policy.models) ? policy.models : []
  return {
    version: Number(policy.version ?? 1),
    default: typeof policy.default === 'string' ? policy.default.trim() : '',
    budget: optionalBudget(policy.budget),
    models: models
      .filter((model) => model && typeof model === 'object' && !Array.isArray(model))
      .map((model, index) => ({
        name: typeof model.name === 'string' && model.name.trim() ? model.name.trim() : `model-${index + 1}`,
        inputPer1k: toRate(model.inputPer1k),
        outputPer1k: toRate(model.outputPer1k),
        quality: clampQuality(model.quality),
      })),
  }
}

/** Estimated cost of one call at a model's per-1k-token prices. */
export function costOf(model, tokensIn, tokensOut) {
  if (!model || typeof model !== 'object') return 0
  const input = toTokens(tokensIn)
  const output = toTokens(tokensOut)
  return roundCost((input / 1000) * toRate(model.inputPer1k) + (output / 1000) * toRate(model.outputPer1k))
}

/**
 * Map a caller's complexity label or numeric level to the minimum acceptable
 * model quality (1..5). Unknown values fall back to the middle tier.
 */
export function requiredQuality(complexity) {
  if (typeof complexity === 'number' && Number.isFinite(complexity)) return clampQuality(complexity)
  if (typeof complexity === 'string') {
    const key = complexity.trim().toLowerCase()
    if (key in QUALITY_BY_LABEL) return QUALITY_BY_LABEL[key]
    const number = Number(key)
    if (Number.isFinite(number)) return clampQuality(number)
  }
  return 3
}

function describeBudget(budget) {
  return Number.isFinite(budget) ? `budget ${roundCost(budget)}` : 'no budget cap'
}

/**
 * Choose a model for one call. Preference order:
 * 1. cheapest model that meets the required quality and fits the budget;
 * 2. otherwise the best-quality affordable model (quality relaxed);
 * 3. otherwise the cheapest model overall, with the budget overrun reported.
 */
export function route(policyInput, options = {}) {
  const policy = normalizePolicy(policyInput)
  const tokensIn = toTokens(options.tokensIn)
  const tokensOut = toTokens(options.tokensOut)
  const need = requiredQuality(options.complexity)
  const budgetSource = options.budgetLeft ?? policy.budget
  const budget = budgetSource === null || budgetSource === undefined || budgetSource === ''
    ? Number.POSITIVE_INFINITY
    : Number.isFinite(Number(budgetSource)) ? Math.max(0, Number(budgetSource)) : Number.POSITIVE_INFINITY

  const candidates = policy.models.map((model) => {
    const estimatedCost = costOf(model, tokensIn, tokensOut)
    return {
      model: model.name,
      estimatedCost,
      quality: model.quality,
      withinBudget: estimatedCost <= budget + EPSILON,
      meetsQuality: model.quality >= need,
    }
  })

  if (candidates.length === 0) {
    return {
      model: policy.default || 'default',
      estimatedCost: 0,
      reason: 'no models configured in policy; returned the default model name without a cost estimate',
      alternatives: [],
    }
  }

  const byCost = [...candidates].sort(compareByCost)
  const qualified = byCost.filter((candidate) => candidate.meetsQuality && candidate.withinBudget)
  let chosen
  let reason

  if (qualified.length > 0) {
    chosen = qualified[0]
    reason = `cheapest model meeting quality ${need} within ${describeBudget(budget)}`
  } else {
    const affordable = byCost.filter((candidate) => candidate.withinBudget)
    if (affordable.length > 0) {
      chosen = [...affordable].sort(compareByQuality)[0]
      reason = `no model meets quality ${need} within ${describeBudget(budget)}; chose the best affordable quality ${chosen.quality}`
    } else {
      chosen = byCost[0]
      reason = `${describeBudget(budget)} is below the cheapest estimate; chose the cheapest model and the call may exceed the budget`
    }
  }

  const alternatives = candidates
    .filter((candidate) => candidate !== chosen)
    .sort(compareByCost)

  return {
    model: chosen.model,
    estimatedCost: chosen.estimatedCost,
    reason,
    alternatives,
  }
}

function compareByCost(a, b) {
  return a.estimatedCost - b.estimatedCost || b.quality - a.quality || a.model.localeCompare(b.model)
}

function compareByQuality(a, b) {
  return b.quality - a.quality || a.estimatedCost - b.estimatedCost || a.model.localeCompare(b.model)
}

/**
 * Append one normalized usage record to an in-memory records array and return
 * a new array; the input array is never mutated.
 */
export function record(records, entry) {
  const list = Array.isArray(records) ? records : []
  const source = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {}
  const normalized = {
    ts: typeof source.ts === 'string' && source.ts ? source.ts : new Date().toISOString(),
    model: typeof source.model === 'string' && source.model.trim() ? source.model.trim() : 'unknown',
    tokensIn: toTokens(source.tokensIn),
    tokensOut: toTokens(source.tokensOut),
    cost: toCost(source.cost),
  }
  if (typeof source.source === 'string' && source.source) normalized.source = source.source
  if (typeof source.note === 'string' && source.note) normalized.note = source.note
  return [...list, normalized]
}

/** Aggregate a JSONL-style record list by model and total estimated cost. */
export function summarizeRecords(records) {
  const list = Array.isArray(records) ? records : []
  const byModel = new Map()
  let malformed = 0
  let cost = 0
  let tokensIn = 0
  let tokensOut = 0

  for (const entry of list) {
    if (!entry || typeof entry !== 'object' || entry.malformed) {
      malformed += 1
      continue
    }
    const model = typeof entry.model === 'string' && entry.model ? entry.model : 'unknown'
    const current = byModel.get(model) ?? { model, calls: 0, tokensIn: 0, tokensOut: 0, cost: 0 }
    const entryCost = toCost(entry.cost)
    current.calls += 1
    current.tokensIn += toTokens(entry.tokensIn)
    current.tokensOut += toTokens(entry.tokensOut)
    current.cost += entryCost
    byModel.set(model, current)
    cost += entryCost
    tokensIn += toTokens(entry.tokensIn)
    tokensOut += toTokens(entry.tokensOut)
  }

  return {
    total: list.length,
    malformed,
    cost: roundCost(cost),
    tokensIn,
    tokensOut,
    byModel: [...byModel.values()]
      .map((item) => ({ ...item, cost: roundCost(item.cost) }))
      .sort((a, b) => b.cost - a.cost || a.model.localeCompare(b.model)),
  }
}
