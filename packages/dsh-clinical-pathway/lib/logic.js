/**
 * Pure clinical-pathway logic. No DSH imports, no filesystem access.
 *
 * A pathway is `{ name, steps: [{ id, expectedDays, required }] }`; the actual
 * course is `{ events: [{ stepId, day, reason }] }`. Days are hospital days
 * counted from the pathway start (day 0). Everything is deterministic and
 * malformed input is normalized rather than thrown.
 */

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

/** Normalize a pathway; duplicate or empty step ids are dropped. */
export function normalizePathway(input) {
  const pathway = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const steps = []
  const seen = new Set()
  for (const raw of Array.isArray(pathway.steps) ? pathway.steps : []) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
    const id = String(raw.id ?? '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    const expected = toNumber(raw.expectedDays)
    steps.push({
      id,
      expectedDays: expected !== null && expected >= 0 ? expected : null,
      required: raw.required !== false,
    })
  }
  return { name: String(pathway.name ?? '').trim(), steps }
}

/** Normalize actual events; a non-numeric day is kept as `null`. */
export function normalizeActual(input) {
  const actual = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const events = []
  for (const raw of Array.isArray(actual.events) ? actual.events : []) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
    const stepId = String(raw.stepId ?? raw.step ?? '').trim()
    if (!stepId) continue
    events.push({
      stepId,
      day: toNumber(raw.day ?? raw.actualDay),
      reason: String(raw.reason ?? '').trim(),
      index: events.length,
    })
  }
  return { events }
}

/** Keep the first usable event per step, preferring an event with a day. */
function eventMap(events) {
  const map = new Map()
  for (const event of events) {
    const existing = map.get(event.stepId)
    if (!existing) map.set(event.stepId, event)
    else if (existing.day === null && event.day !== null) map.set(event.stepId, event)
  }
  return map
}

function uniqueUnexpected(events, known) {
  const unexpected = []
  const seen = new Set()
  for (const event of events) {
    if (known.has(event.stepId) || seen.has(event.stepId)) continue
    seen.add(event.stepId)
    unexpected.push(event.stepId)
  }
  return unexpected
}

/**
 * Check completion, required/optional gaps, unexpected steps, ordering and
 * lateness. `ok` is false when a required step is missing, the chronological
 * order contradicts the pathway order, or an unknown step appears.
 */
export function checkPathway(pathwayInput, actualInput) {
  const pathway = normalizePathway(pathwayInput)
  const actual = normalizeActual(actualInput)
  const byStep = eventMap(actual.events)
  const indexOf = new Map(pathway.steps.map((step, index) => [step.id, index]))
  const completed = []
  const missing = []
  const optionalMissing = []
  const late = []

  for (const step of pathway.steps) {
    const event = byStep.get(step.id)
    if (!event) {
      if (step.required) missing.push(step.id)
      else optionalMissing.push(step.id)
      continue
    }
    completed.push(step.id)
    if (event.day !== null && step.expectedDays !== null && event.day > step.expectedDays) {
      late.push({
        stepId: step.id,
        expectedDays: step.expectedDays,
        actualDay: event.day,
        deviationDays: event.day - step.expectedDays,
      })
    }
  }

  const unexpected = uniqueUnexpected(actual.events, indexOf)
  const chronological = actual.events
    .filter((event) => indexOf.has(event.stepId) && event.day !== null)
    .sort((a, b) => a.day - b.day || a.index - b.index)
  const orderIssues = []
  let highest = null
  for (const event of chronological) {
    const index = indexOf.get(event.stepId)
    if (highest && index < highest.index) {
      orderIssues.push({
        stepId: event.stepId,
        afterStepId: highest.stepId,
        day: event.day,
        afterDay: highest.day,
      })
      continue
    }
    highest = { index, stepId: event.stepId, day: event.day }
  }

  const total = pathway.steps.length
  return {
    pathway: pathway.name,
    ok: missing.length === 0 && orderIssues.length === 0 && unexpected.length === 0,
    total,
    completed,
    missing,
    optionalMissing,
    unexpected,
    orderIssues,
    late,
    completionRate: total === 0 ? 100 : Math.round((completed.length / total) * 100),
  }
}

/**
 * Compare actual days against expected days and expose a reason placeholder.
 *
 * A deviation within `toleranceDays` (default 0) counts as on time and does not
 * require a reason. `totalDeviationDays` is the signed sum; `totalDelayDays`
 * sums only positive deviations.
 */
export function variance(pathwayInput, actualInput, options = {}) {
  const pathway = normalizePathway(pathwayInput)
  const actual = normalizeActual(actualInput)
  const byStep = eventMap(actual.events)
  const rawTolerance = toNumber(options?.toleranceDays)
  const toleranceDays = rawTolerance !== null && rawTolerance >= 0 ? rawTolerance : 0
  const indexOf = new Map(pathway.steps.map((step, index) => [step.id, index]))
  const steps = []
  let totalDeviationDays = 0
  let totalDelayDays = 0
  let delayed = 0
  let early = 0
  let onTime = 0
  let unexplained = 0
  const missing = []

  for (const step of pathway.steps) {
    const event = byStep.get(step.id)
    if (!event) {
      missing.push(step.id)
      continue
    }
    const deviationDays = event.day !== null && step.expectedDays !== null
      ? event.day - step.expectedDays
      : null
    let status = 'unknown'
    if (deviationDays !== null) {
      if (deviationDays > toleranceDays) status = 'delayed'
      else if (deviationDays < -toleranceDays) status = 'early'
      else status = 'on-time'
    }
    const reasonRequired = status === 'delayed' || status === 'early'
    const reason = event.reason || null
    if (deviationDays !== null) {
      totalDeviationDays += deviationDays
      if (deviationDays > 0) totalDelayDays += deviationDays
    }
    if (status === 'delayed') delayed += 1
    else if (status === 'early') early += 1
    else if (status === 'on-time') onTime += 1
    if (reasonRequired && reason === null) unexplained += 1
    steps.push({
      stepId: step.id,
      expectedDays: step.expectedDays,
      actualDay: event.day,
      deviationDays,
      status,
      reason,
      reasonRequired,
      reasonPlaceholder: reasonRequired && reason === null ? '<variance reason not recorded>' : null,
    })
  }

  return {
    pathway: pathway.name,
    toleranceDays,
    totalDeviationDays,
    totalDelayDays,
    delayed,
    early,
    onTime,
    unexplained,
    missing,
    unexpected: uniqueUnexpected(actual.events, indexOf),
    steps,
  }
}
