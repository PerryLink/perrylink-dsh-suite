/**
 * Pure run-alert logic. No DSH imports, so `node --test` can run it without an
 * installed Harness.
 *
 * Rules shape:
 *   { rules: [{ id, metric, op, threshold, window }] }
 * Metrics shape (any of these per metric):
 *   number | numeric string | { value } | [samples] | { values: [samples] }
 * `window` is the number of most recent samples averaged before comparing.
 */

export const METRIC_NAMES = Object.freeze(['failureRate', 'cost', 'durationMs', 'tokens'])
export const OPS = Object.freeze(['>', '<', '>='])
export const DEFAULT_WINDOW = 1

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function round(value, digits = 6) {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function numberOrNull(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function windowOrNull(value) {
  const number = numberOrNull(value)
  if (number === null || !Number.isInteger(number) || number < 1) return null
  return number
}

function formatNumber(value) {
  return String(round(value, 6))
}

function invalidEntry(index, id, reason) {
  return { index, id: text(id), reason }
}

/**
 * Normalize a rules document or a bare rules array. Valid rules are returned
 * in order; invalid entries carry a reason instead of throwing.
 */
export function normalizeRules(input) {
  let raw = []
  let containerProblem = ''
  if (Array.isArray(input)) {
    raw = input
  } else if (isPlainObject(input)) {
    if (Array.isArray(input.rules)) raw = input.rules
    else if (Object.hasOwn(input, 'rules') && input.rules !== undefined) {
      containerProblem = 'rules must be an array'
    }
  }

  const invalid = []
  if (containerProblem) invalid.push(invalidEntry(-1, '', containerProblem))

  const rules = []
  const seen = new Set()
  raw.forEach((item, index) => {
    if (!isPlainObject(item)) {
      invalid.push(invalidEntry(index, '', 'rule must be an object'))
      return
    }
    const id = text(item.id) || `rule-${index + 1}`
    if (seen.has(id)) {
      invalid.push(invalidEntry(index, id, `duplicate rule id: ${id}`))
      return
    }
    if (!METRIC_NAMES.includes(item.metric)) {
      invalid.push(invalidEntry(index, id, `unknown metric: ${item.metric ?? '(missing)'}`))
      return
    }
    if (!OPS.includes(item.op)) {
      invalid.push(invalidEntry(index, id, `unknown op: ${item.op ?? '(missing)'}`))
      return
    }
    const threshold = numberOrNull(item.threshold)
    if (threshold === null) {
      invalid.push(invalidEntry(index, id, 'threshold must be a finite number'))
      return
    }
    const window = item.window === undefined ? DEFAULT_WINDOW : windowOrNull(item.window)
    if (window === null) {
      invalid.push(invalidEntry(index, id, 'window must be a positive integer'))
      return
    }
    seen.add(id)
    rules.push({ id, metric: item.metric, op: item.op, threshold, window })
  })

  return { rules, invalid }
}

function metricsObject(input) {
  if (!isPlainObject(input)) return {}
  if (!METRIC_NAMES.some((metric) => Object.hasOwn(input, metric)) && isPlainObject(input.metrics)) {
    return input.metrics
  }
  return input
}

function readValue(raw, window, metric) {
  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    return { ok: false, reason: `metric "${metric}" is missing` }
  }

  if (Array.isArray(raw)) return readSamples(raw, window, metric)
  if (isPlainObject(raw)) {
    if (Object.hasOwn(raw, 'value')) return readValue(raw.value, window, metric)
    if (Array.isArray(raw.values)) return readSamples(raw.values, window, metric)
    if (Array.isArray(raw.samples)) return readSamples(raw.samples, window, metric)
    return { ok: false, reason: `metric "${metric}" is not numeric` }
  }

  const number = numberOrNull(raw)
  if (number === null) return { ok: false, reason: `metric "${metric}" is not numeric` }
  return { ok: true, value: number, samples: 1 }
}

function readSamples(values, window, metric) {
  const samples = values.map(numberOrNull).filter((value) => value !== null)
  if (samples.length === 0) {
    return { ok: false, reason: `metric "${metric}" has no numeric samples` }
  }
  const used = samples.slice(-window)
  const value = round(used.reduce((sum, sample) => sum + sample, 0) / used.length)
  return { ok: true, value, samples: used.length }
}

function compare(value, op, threshold) {
  if (op === '>') return value > threshold
  if (op === '<') return value < threshold
  return value >= threshold
}

function samplesNote(samples) {
  return samples > 1 ? ` (mean of last ${samples} samples)` : ''
}

function triggeredReason(value, op, threshold, samples) {
  return `${formatNumber(value)} ${op} ${formatNumber(threshold)}${samplesNote(samples)}`
}

function untriggeredReason(value, op, threshold, samples) {
  const inverted = op === '>' ? '<=' : op === '<' ? '>=' : '<'
  return `${formatNumber(value)} ${inverted} ${formatNumber(threshold)}${samplesNote(samples)}`
}

/**
 * Evaluate every valid rule against the metrics. Triggered rules carry the
 * observed value; untriggered rules carry the comparison that failed or the
 * reason the metric could not be read.
 */
export function checkAlerts(rulesInput, metricsInput) {
  const { rules, invalid } = normalizeRules(rulesInput)
  const source = metricsObject(metricsInput)
  const triggered = []
  const untriggered = []

  for (const rule of rules) {
    const base = {
      id: rule.id,
      metric: rule.metric,
      op: rule.op,
      threshold: rule.threshold,
      window: rule.window,
    }
    const reading = readValue(source[rule.metric], rule.window, rule.metric)
    if (!reading.ok) {
      untriggered.push({ ...base, value: null, samples: 0, reason: reading.reason })
      continue
    }
    const entry = {
      ...base,
      value: reading.value,
      samples: reading.samples,
      reason: triggeredReason(reading.value, rule.op, rule.threshold, reading.samples),
    }
    if (compare(reading.value, rule.op, rule.threshold)) {
      triggered.push(entry)
    } else {
      entry.reason = untriggeredReason(reading.value, rule.op, rule.threshold, reading.samples)
      untriggered.push(entry)
    }
  }

  return {
    triggered,
    untriggered,
    invalid,
    checked: rules.length,
    total: rules.length + invalid.length,
  }
}

/**
 * Aggregate a check result: counts overall and per metric, plus a headline.
 */
export function alertSummary(result) {
  const triggered = Array.isArray(result?.triggered) ? result.triggered : []
  const untriggered = Array.isArray(result?.untriggered) ? result.untriggered : []
  const invalid = Array.isArray(result?.invalid) ? result.invalid : []
  const byMetric = {}
  for (const metric of METRIC_NAMES) byMetric[metric] = { triggered: 0, untriggered: 0 }
  for (const entry of triggered) {
    if (byMetric[entry.metric]) byMetric[entry.metric].triggered += 1
  }
  for (const entry of untriggered) {
    if (byMetric[entry.metric]) byMetric[entry.metric].untriggered += 1
  }
  const total = triggered.length + untriggered.length + invalid.length
  const headline = [
    `${triggered.length} of ${total} alert${total === 1 ? '' : 's'} triggered`,
    invalid.length > 0 ? `${invalid.length} invalid rule${invalid.length === 1 ? '' : 's'}` : '',
  ].filter(Boolean).join('; ')

  return {
    total,
    triggered: triggered.length,
    untriggered: untriggered.length,
    invalid: invalid.length,
    ok: triggered.length === 0,
    byMetric,
    headline,
  }
}
