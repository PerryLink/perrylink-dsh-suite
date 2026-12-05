/**
 * Pure run-diff logic. No DSH imports, so `node --test` can run it without an
 * installed Harness.
 *
 * A trace is an array of loosely shaped events, or an object `{ events }`:
 *   { ts, type, tool, status: 'ok' | 'error', durationMs, tokensIn, tokensOut, error }
 * Every function tolerates malformed events (null, strings, bad numbers).
 */

const TOOL_TYPES = new Set([
  'tool',
  'tool_call',
  'tool-call',
  'tool_use',
  'tool-use',
  'function_call',
  'function-call',
])

const EVENT_KEYS = [
  'ts',
  'type',
  'tool',
  'name',
  'status',
  'success',
  'durationMs',
  'tokensIn',
  'tokensOut',
  'error',
  'errorMessage',
]

const METRICS = [
  ['steps', 'steps'],
  ['tokensIn', 'tokens'],
  ['tokensOut', 'tokens'],
  ['durationMs', 'ms'],
  ['failures', 'failures'],
]

export const DEFAULT_TOP = 5
export const MAX_TOP = 50

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function looksLikeEvent(value) {
  return isPlainObject(value) && EVENT_KEYS.some((key) => Object.hasOwn(value, key))
}

function toNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, value)
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value)
    if (Number.isFinite(number)) return Math.max(0, number)
  }
  return 0
}

function round(value, digits = 3) {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function errorText(event) {
  if (typeof event === 'string') return event.trim()
  if (!isPlainObject(event)) return ''
  for (const key of ['error', 'errorMessage', 'detail', 'reason']) {
    const value = event[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (isPlainObject(value) && typeof value.message === 'string' && value.message.trim()) {
      return value.message.trim()
    }
  }
  return ''
}

function statusOf(event) {
  const raw = typeof event.status === 'string' ? event.status.trim().toLowerCase() : ''
  if (['ok', 'success', 'succeeded', 'pass', 'passed'].includes(raw)) return 'ok'
  if (['error', 'failed', 'failure', 'fail'].includes(raw)) return 'error'
  if (event.success === false) return 'error'
  if (!raw && errorText(event)) return 'error'
  return 'other'
}

function isFailure(event) {
  return statusOf(event) === 'error'
}

function toolNameOf(event) {
  if (typeof event.tool === 'string' && event.tool.trim()) return event.tool.trim()
  const type = typeof event.type === 'string' ? event.type.toLowerCase() : ''
  if (TOOL_TYPES.has(type) && typeof event.name === 'string' && event.name.trim()) {
    return event.name.trim()
  }
  return ''
}

function failureKeyOf(event) {
  const tool = toolNameOf(event)
  if (tool) return tool
  if (typeof event.type === 'string' && event.type.trim()) return event.type.trim()
  return '(unknown)'
}

/**
 * Normalize a trace value into an event array. Accepts an array, `{ events }`,
 * or a single event object; anything else is an empty trace.
 */
export function eventList(input) {
  if (Array.isArray(input)) return input
  if (isPlainObject(input) && Array.isArray(input.events)) return input.events
  if (looksLikeEvent(input)) return [input]
  return []
}

/**
 * Parse a trace from JSON or JSONL text. Unparsable JSONL lines become `null`
 * entries so callers can report them as malformed instead of dropping them.
 */
export function parseTraceText(text) {
  const raw = typeof text === 'string' ? text.trim() : ''
  if (!raw) return []

  if (raw.startsWith('[') || raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
      if (isPlainObject(parsed) && Array.isArray(parsed.events)) return parsed.events
      if (looksLikeEvent(parsed)) return [parsed]
      return []
    } catch {
      // Not one JSON document: fall through to line-by-line parsing.
    }
  }

  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
}

function inspectRun(input) {
  const events = eventList(input)
  const tools = new Map()
  const failureByKey = new Map()
  let steps = 0
  let malformed = 0
  let tokensIn = 0
  let tokensOut = 0
  let durationMs = 0
  let failures = 0

  for (const event of events) {
    if (!isPlainObject(event)) {
      malformed += 1
      continue
    }

    steps += 1
    tokensIn += toNumber(event.tokensIn)
    tokensOut += toNumber(event.tokensOut)
    durationMs += toNumber(event.durationMs)

    const tool = toolNameOf(event)
    if (tool) {
      const entry = tools.get(tool) ?? { tool, calls: 0, failures: 0, durationMs: 0 }
      entry.calls += 1
      entry.durationMs += toNumber(event.durationMs)
      if (isFailure(event)) entry.failures += 1
      tools.set(tool, entry)
    }

    if (isFailure(event)) {
      failures += 1
      const key = failureKeyOf(event)
      failureByKey.set(key, (failureByKey.get(key) ?? 0) + 1)
    }
  }

  for (const entry of tools.values()) entry.durationMs = round(entry.durationMs)

  return {
    steps,
    malformed,
    tokensIn: round(tokensIn),
    tokensOut: round(tokensOut),
    durationMs: round(durationMs),
    failures,
    tools,
    failureByKey,
  }
}

/**
 * Aggregate one trace into steps, tokens, duration, tool calls, and failures.
 */
export function summarizeRun(input) {
  const run = inspectRun(input)
  return {
    steps: run.steps,
    malformed: run.malformed,
    tokensIn: run.tokensIn,
    tokensOut: run.tokensOut,
    durationMs: run.durationMs,
    failures: run.failures,
    toolCalls: [...run.tools.values()].reduce((total, entry) => total + entry.calls, 0),
    tools: [...run.tools.values()]
      .sort((a, b) => b.calls - a.calls || compareText(a.tool, b.tool))
      .map((entry) => ({ ...entry })),
    failureKeys: [...run.failureByKey.entries()]
      .map(([key, failures]) => ({ key, failures }))
      .sort((a, b) => b.failures - a.failures || compareText(a.key, b.key)),
  }
}

function compareText(a, b) {
  const left = String(a)
  const right = String(b)
  if (left < right) return -1
  if (left > right) return 1
  return 0
}

function metricDelta(from, to) {
  return { from, to, delta: round(to - from) }
}

function toolEntry(entry) {
  return {
    tool: entry.tool,
    calls: entry.calls,
    failures: entry.failures,
    durationMs: round(entry.durationMs),
  }
}

function topLimit(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return DEFAULT_TOP
  return Math.max(1, Math.min(MAX_TOP, Math.trunc(number)))
}

/**
 * Compare two traces.
 *
 * Returns per-run summaries, numeric deltas, tool-call differences
 * (added / removed / changed), failure differences, and the largest changes
 * sorted by absolute delta.
 */
export function diffRuns(a, b, options = {}) {
  const left = inspectRun(a)
  const right = inspectRun(b)

  const delta = {
    steps: right.steps - left.steps,
    tokensIn: round(right.tokensIn - left.tokensIn),
    tokensOut: round(right.tokensOut - left.tokensOut),
    durationMs: round(right.durationMs - left.durationMs),
  }

  const added = []
  const removed = []
  const changed = []
  let unchanged = 0

  const names = new Set([...left.tools.keys(), ...right.tools.keys()])
  for (const name of [...names].sort(compareText)) {
    const before = left.tools.get(name)
    const after = right.tools.get(name)
    if (!before && after) {
      added.push(toolEntry(after))
      continue
    }
    if (before && !after) {
      removed.push(toolEntry(before))
      continue
    }
    if (!before || !after) continue

    const calls = metricDelta(before.calls, after.calls)
    const failures = metricDelta(before.failures, after.failures)
    const durationMs = metricDelta(before.durationMs, after.durationMs)
    if (calls.delta === 0 && failures.delta === 0 && durationMs.delta === 0) {
      unchanged += 1
      continue
    }
    changed.push({ tool: name, calls, failures, durationMs })
  }

  const failureAdded = []
  const failureRemoved = []
  const failureChanged = []
  const failureKeys = new Set([...left.failureByKey.keys(), ...right.failureByKey.keys()])
  for (const key of [...failureKeys].sort(compareText)) {
    const before = left.failureByKey.get(key) ?? 0
    const after = right.failureByKey.get(key) ?? 0
    if (before === after) continue
    const entry = { key, from: before, to: after, delta: after - before }
    if (before === 0) failureAdded.push(entry)
    else if (after === 0) failureRemoved.push(entry)
    else failureChanged.push(entry)
  }

  const candidates = []
  for (const [name, unit] of METRICS) {
    const change = name === 'failures' ? right.failures - left.failures : delta[name]
    if (change === 0) continue
    candidates.push({
      name,
      kind: 'metric',
      unit,
      from: name === 'failures' ? left.failures : left[name],
      to: name === 'failures' ? right.failures : right[name],
      delta: change,
    })
  }
  for (const entry of changed) {
    if (entry.durationMs.delta === 0) continue
    candidates.push({
      name: entry.tool,
      kind: 'tool',
      unit: 'ms',
      from: entry.durationMs.from,
      to: entry.durationMs.to,
      delta: entry.durationMs.delta,
    })
  }

  candidates.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta)
    || compareText(x.name, y.name)
    || compareText(x.kind, y.kind))

  return {
    a: {
      steps: left.steps,
      tokensIn: left.tokensIn,
      tokensOut: left.tokensOut,
      durationMs: left.durationMs,
      failures: left.failures,
      malformed: left.malformed,
    },
    b: {
      steps: right.steps,
      tokensIn: right.tokensIn,
      tokensOut: right.tokensOut,
      durationMs: right.durationMs,
      failures: right.failures,
      malformed: right.malformed,
    },
    delta,
    tools: { added, removed, changed, unchanged },
    failures: {
      from: left.failures,
      to: right.failures,
      delta: right.failures - left.failures,
      added: failureAdded,
      removed: failureRemoved,
      changed: failureChanged,
    },
    topChanges: candidates.slice(0, topLimit(options?.top)),
  }
}
