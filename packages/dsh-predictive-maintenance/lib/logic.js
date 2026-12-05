/**
 * Pure maintenance risk scoring and planning. No DSH imports, no I/O.
 *
 * An asset is a flat summary:
 * `{ id, runtimeHours, cycles, temperatureC, vibrationMm, lastServiceDays }`.
 * Scores are heuristic weighted threshold proximity, not a trained model.
 */

export const METRICS = Object.freeze([
  { key: 'runtimeHours', label: 'Runtime hours', unit: 'h', weight: 25 },
  { key: 'cycles', label: 'Cycles', unit: 'cycles', weight: 20 },
  { key: 'temperatureC', label: 'Temperature', unit: '°C', weight: 15 },
  { key: 'vibrationMm', label: 'Vibration', unit: 'mm/s', weight: 25 },
  { key: 'lastServiceDays', label: 'Days since service', unit: 'days', weight: 15 },
])

export const DEFAULT_THRESHOLDS = Object.freeze({
  runtimeHours: Object.freeze({ warn: 6000, critical: 9000 }),
  cycles: Object.freeze({ warn: 400000, critical: 600000 }),
  temperatureC: Object.freeze({ warn: 70, critical: 90 }),
  vibrationMm: Object.freeze({ warn: 3.5, critical: 6 }),
  lastServiceDays: Object.freeze({ warn: 120, critical: 180 }),
})

const DAY_MS = 24 * 60 * 60 * 1000

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function numeric(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'boolean') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round(value, places = 1) {
  const factor = 10 ** places
  return Math.round((value + Number.EPSILON) * factor) / factor
}

function pairFrom(value, fallback) {
  const number = numeric(value)
  if (number !== null && number > 0) {
    return { warn: round(number * 0.75, 2), critical: number }
  }
  if (isPlainObject(value)) {
    const warn = numeric(value.warn)
    const critical = numeric(value.critical)
    if (warn !== null && critical !== null && warn > 0 && critical > warn) return { warn, critical }
    if (critical !== null && critical > 0) return { warn: round(critical * 0.75, 2), critical }
    if (warn !== null && warn > 0) return { warn, critical: round(warn * 1.25, 2) }
  }
  return { ...fallback }
}

/**
 * Merge caller thresholds with the defaults. A bare number is treated as the
 * critical threshold (warning is 75% of it); `{ warn, critical }` is used as
 * given when the ordering is valid.
 */
export function normalizeThresholds(input) {
  const custom = isPlainObject(input) ? input : {}
  const result = {}
  for (const metric of METRICS) {
    result[metric.key] = pairFrom(custom[metric.key], DEFAULT_THRESHOLDS[metric.key])
  }
  return result
}

function metricPoints(value, pair, weight) {
  if (value <= 0) return 0
  if (value >= pair.critical) return weight
  if (value >= pair.warn) {
    const progress = (value - pair.warn) / (pair.critical - pair.warn)
    return weight * (0.5 + 0.5 * progress)
  }
  return weight * 0.5 * (value / pair.warn)
}

function levelFor(score) {
  if (score >= 70) return 'critical'
  if (score >= 45) return 'high'
  if (score >= 20) return 'moderate'
  return 'low'
}

/**
 * Score one asset from 0 (no threshold signal) to 100 (all metrics at their
 * critical thresholds). Reasons explain every metric that contributes points,
 * strongest first (info below warning, warning, or critical). Missing or
 * non-numeric metrics are reported in `missing` and do not add points.
 */
export function scoreAsset(assetInput, thresholdsInput) {
  const asset = isPlainObject(assetInput) ? assetInput : {}
  const thresholds = normalizeThresholds(thresholdsInput)
  const reasons = []
  const missing = []
  let points = 0

  for (const metric of METRICS) {
    const value = numeric(asset[metric.key])
    if (value === null) {
      missing.push(metric.key)
      continue
    }
    const pair = thresholds[metric.key]
    const contribution = metricPoints(value, pair, metric.weight)
    points += contribution
    if (contribution > 0) {
      const severity = value >= pair.critical ? 'critical' : value >= pair.warn ? 'warning' : 'info'
      const description = severity === 'critical'
        ? 'is at or above the critical threshold'
        : severity === 'warning'
          ? 'is above the warning threshold'
          : 'is below the warning threshold but contributes to the score'
      reasons.push({
        metric: metric.key,
        label: metric.label,
        value,
        unit: metric.unit,
        severity,
        warn: pair.warn,
        critical: pair.critical,
        points: round(contribution),
        message: `${metric.label} ${value}${metric.unit} ${description} (warn ${pair.warn}${metric.unit}, critical ${pair.critical}${metric.unit})`,
      })
    }
  }

  reasons.sort((left, right) => right.points - left.points || left.metric.localeCompare(right.metric))
  const score = Math.max(0, Math.min(100, Math.round(points)))
  return {
    id: String(asset.id ?? 'unnamed-asset'),
    score,
    level: levelFor(score),
    reasons,
    missing,
    summary: {
      scored: METRICS.length - missing.length,
      triggered: reasons.length,
      missing: missing.length,
      weightedPoints: round(points),
    },
  }
}

function dueBand(score) {
  if (score >= 70) return { dueInDays: 0, action: 'immediate' }
  if (score >= 45) return { dueInDays: 7, action: 'urgent' }
  if (score >= 20) return { dueInDays: 30, action: 'planned' }
  if (score > 0) return { dueInDays: 90, action: 'watch' }
  return { dueInDays: null, action: 'monitor' }
}

function recommendationFor(action, topMetric) {
  if (action === 'immediate') return `Stop or restrict operation and inspect ${topMetric} before the next run.`
  if (action === 'urgent') return `Schedule inspection within 7 days, prioritising ${topMetric}.`
  if (action === 'planned') return `Plan servicing within 30 days and monitor ${topMetric}.`
  if (action === 'watch') return `Keep monitoring; review ${topMetric} at the next service window.`
  return 'No action from the current thresholds; keep the normal service interval.'
}

/**
 * Score and rank assets for a maintenance horizon. Assets with a due band at or
 * inside `horizonDays` are returned in `items`, earliest first. Assets beyond
 * the horizon are counted in `deferred`; zero-signal assets are `monitor`.
 */
export function planMaintenance(assetsInput, options = {}) {
  const requested = numeric(isPlainObject(options) ? options.horizonDays : undefined)
  const horizonDays = requested !== null && requested >= 0 ? Math.round(requested) : 30
  const warnings = []
  const scored = []

  if (!Array.isArray(assetsInput)) {
    return {
      horizonDays,
      items: [],
      warnings: [{ code: 'invalid-assets', message: 'assets must be an array of asset objects' }],
      summary: {
        assets: 0,
        scored: 0,
        included: 0,
        immediate: 0,
        urgent: 0,
        planned: 0,
        watch: 0,
        monitor: 0,
        deferred: 0,
        incomplete: 0,
        horizonDays,
      },
    }
  }

  assetsInput.forEach((asset, index) => {
    if (!isPlainObject(asset)) {
      warnings.push({ code: 'invalid-asset', index, message: `assets[${index}] is not an object` })
      return
    }
    const result = scoreAsset(asset)
    scored.push(result)
  })

  const items = []
  let deferred = 0
  let monitor = 0
  let immediate = 0
  let urgent = 0
  let planned = 0
  let watch = 0
  let incomplete = 0

  for (const result of scored) {
    if (result.missing.length > 0) incomplete += 1
    const band = dueBand(result.score)
    if (band.action === 'immediate') immediate += 1
    else if (band.action === 'urgent') urgent += 1
    else if (band.action === 'planned') planned += 1
    else if (band.action === 'watch') watch += 1
    else monitor += 1

    if (band.dueInDays === null || band.dueInDays > horizonDays) {
      if (band.dueInDays !== null) deferred += 1
      continue
    }
    const topReason = result.reasons[0]
    items.push({
      id: result.id,
      score: result.score,
      level: result.level,
      dueInDays: band.dueInDays,
      action: band.action,
      topMetric: topReason?.metric ?? null,
      recommendation: recommendationFor(band.action, topReason?.label ?? 'the asset'),
      reasons: result.reasons,
      missing: result.missing,
    })
  }

  items.sort((left, right) => left.dueInDays - right.dueInDays
    || right.score - left.score
    || left.id.localeCompare(right.id))

  return {
    horizonDays,
    items,
    warnings,
    summary: {
      assets: assetsInput.length,
      scored: scored.length,
      included: items.length,
      immediate,
      urgent,
      planned,
      watch,
      monitor,
      deferred,
      incomplete,
      horizonDays,
    },
  }
}
