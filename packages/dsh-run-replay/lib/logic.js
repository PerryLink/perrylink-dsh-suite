/**
 * Pure replay planning and diffing. No DSH imports, so `node --test` can run
 * it without an installed Harness.
 *
 * A trace is a loosely shaped list of events. Each tool-call event becomes a
 * replay step with a parameter summary, a stable argument hash, and an
 * expected result hash. `diffReplay` aligns a plan with actual calls and
 * reports missing steps, out-of-order steps, result mismatches, and extras.
 */

import crypto from 'node:crypto'

const TOOL_TYPES = new Set([
  'tool',
  'tool_call',
  'tool-call',
  'tool_use',
  'tool-use',
  'function_call',
  'function-call',
])

const ARG_FIELDS = ['args', 'arguments', 'input', 'params', 'toolInput', 'tool_input']
const RESULT_FIELDS = ['result', 'output', 'response', 'toolResult', 'tool_result', 'content']

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex')
}

/**
 * Deterministic JSON serialization: object keys are sorted, cycles become
 * `"[circular]"`, and unsupported values get stable placeholders.
 */
export function stableStringify(value) {
  const seen = new WeakSet()
  const walk = (input) => {
    if (input === null) return 'null'
    const type = typeof input
    if (type === 'string') return JSON.stringify(input)
    if (type === 'number') return Number.isFinite(input) ? String(input) : 'null'
    if (type === 'boolean') return input ? 'true' : 'false'
    if (type === 'undefined') return '"[undefined]"'
    if (type === 'bigint') return JSON.stringify(String(input))
    if (type === 'function') return '"[function]"'
    if (type === 'symbol') return '"[symbol]"'
    if (type !== 'object') return JSON.stringify(String(input))
    if (seen.has(input)) return '"[circular]"'
    seen.add(input)
    if (Array.isArray(input)) return `[${input.map(walk).join(',')}]`
    const keys = Object.keys(input).sort()
    return `{${keys.map((key) => `${JSON.stringify(key)}:${walk(input[key])}`).join(',')}}`
  }
  return walk(value)
}

export function hashValue(value) {
  return sha256(stableStringify(value))
}

/**
 * Summarize tool arguments without storing them in full: sorted key names, a
 * character count, a short preview, and a stable hash. No args -> empty
 * summary with an empty hash.
 */
export function summarizeArgs(input) {
  if (input === undefined) return { keys: [], chars: 0, preview: '', hash: '' }
  const text = stableStringify(input)
  return {
    keys: isPlainObject(input) ? Object.keys(input).sort() : [],
    chars: text.length,
    preview: text.length > 120 ? `${text.slice(0, 117)}...` : text,
    hash: sha256(text),
  }
}

function pickField(event, fields) {
  for (const field of fields) {
    if (Object.hasOwn(event, field) && event[field] !== undefined) return { present: true, value: event[field] }
  }
  return { present: false, value: undefined }
}

function eventType(event) {
  return typeof event?.type === 'string' ? event.type.toLowerCase() : ''
}

export function toolName(event) {
  if (!isPlainObject(event)) return ''
  if (typeof event.tool === 'string' && event.tool.trim()) return event.tool.trim()
  if (typeof event.toolName === 'string' && event.toolName.trim()) return event.toolName.trim()
  const type = eventType(event)
  if (!TOOL_TYPES.has(type)) return ''
  if (typeof event.name === 'string' && event.name.trim()) return event.name.trim()
  if (typeof event.function?.name === 'string' && event.function.name.trim()) return event.function.name.trim()
  return ''
}

function statusOf(event) {
  const raw = typeof event?.status === 'string' ? event.status.trim().toLowerCase() : ''
  if (['ok', 'success', 'succeeded', 'pass', 'passed'].includes(raw)) return 'ok'
  if (['error', 'failed', 'failure', 'fail'].includes(raw)) return 'error'
  if (!raw && errorText(event)) return 'error'
  return 'other'
}

function errorText(event) {
  const value = event?.error ?? event?.errorMessage ?? event?.message
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object') return stableStringify(value)
  return ''
}

function eventList(events) {
  if (Array.isArray(events)) return events
  if (isPlainObject(events)) {
    for (const key of ['events', 'trace', 'records']) {
      if (Array.isArray(events[key])) return events[key]
    }
    if (toolName(events)) return [events]
  }
  return []
}

function stepFromEvent(event, eventIndex, step) {
  const args = pickField(event, ARG_FIELDS)
  const result = pickField(event, RESULT_FIELDS)
  const error = errorText(event)
  return {
    step,
    tool: toolName(event),
    eventIndex,
    ts: typeof event.ts === 'string' ? event.ts : '',
    args: summarizeArgs(args.present ? args.value : undefined),
    expected: {
      status: statusOf(event),
      resultHash: result.present ? hashValue(result.value) : '',
      errorHash: error ? hashValue(error) : '',
    },
  }
}

/**
 * Split a trace into replayable tool-call steps. Non-tool events are counted
 * as `skipped`; malformed entries are counted as `malformed`.
 */
export function planReplay(events) {
  const list = eventList(events)
  const steps = []
  let malformed = 0
  let skipped = 0
  list.forEach((event, eventIndex) => {
    if (!isPlainObject(event) || event.malformed === true) {
      malformed += 1
      return
    }
    if (!toolName(event)) {
      skipped += 1
      return
    }
    steps.push(stepFromEvent(event, eventIndex, steps.length + 1))
  })
  return {
    version: 1,
    total: steps.length,
    sourceEvents: list.length,
    malformed,
    skipped,
    tools: [...new Set(steps.map((step) => step.tool))].sort(),
    steps,
  }
}

function normalizePlan(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.steps)
      ? input.steps
      : []
  return source.filter((step) => isPlainObject(step)).map((step, index) => ({
    step: Number.isFinite(Number(step.step)) ? Number(step.step) : index + 1,
    tool: String(step.tool ?? step.name ?? ''),
    argsHash: typeof step.args?.hash === 'string'
      ? step.args.hash
      : typeof step.argsHash === 'string'
        ? step.argsHash
        : '',
    expected: {
      status: String(step.expected?.status ?? step.status ?? ''),
      resultHash: typeof step.expected?.resultHash === 'string'
        ? step.expected.resultHash
        : typeof step.resultHash === 'string'
          ? step.resultHash
          : '',
    },
  }))
}

function isPlanStep(item) {
  return isPlainObject(item) && (
    isPlainObject(item.expected)
    || (isPlainObject(item.args) && typeof item.args.hash === 'string')
    || typeof item.argsHash === 'string'
  )
}

function actualList(input) {
  if (Array.isArray(input)) return input
  if (!isPlainObject(input)) return []
  for (const key of ['actual', 'events', 'calls', 'items', 'trace', 'steps']) {
    if (Array.isArray(input[key])) return input[key]
  }
  return toolName(input) ? [input] : []
}

function normalizeActual(input) {
  const source = actualList(input)

  const actual = []
  source.forEach((item, index) => {
    if (!isPlainObject(item)) return
    if (isPlanStep(item)) {
      actual.push({
        index,
        tool: String(item.tool ?? item.name ?? ''),
        argsHash: typeof item.args?.hash === 'string'
          ? item.args.hash
          : typeof item.argsHash === 'string'
            ? item.argsHash
            : '',
        resultHash: typeof item.expected?.resultHash === 'string'
          ? item.expected.resultHash
          : typeof item.resultHash === 'string'
            ? item.resultHash
            : '',
      })
      return
    }
    const name = toolName(item)
    if (!name) return
    const args = pickField(item, ARG_FIELDS)
    const result = pickField(item, RESULT_FIELDS)
    actual.push({
      index,
      tool: name,
      argsHash: args.present ? summarizeArgs(args.value).hash : '',
      resultHash: result.present ? hashValue(result.value) : '',
    })
  })
  return actual
}

function identityMatch(step, actual) {
  if (step.tool !== actual.tool) return false
  if (step.argsHash && actual.argsHash && step.argsHash !== actual.argsHash) return false
  return true
}

/**
 * Compare a replay plan with actual calls. A call is matched by tool name, and
 * by argument hash when both sides provide one. Reported problems:
 * `missing` (plan step never appears), `order` (step appears out of sequence),
 * `mismatch` (result hash differs or is absent), and `unexpected` (unused
 * actual call). Steps may be reordered; used calls are not matched twice.
 */
export function diffReplay(planInput, actualInput) {
  const expected = normalizePlan(planInput)
  const actual = normalizeActual(actualInput)
  const used = new Array(actual.length).fill(false)
  const missing = []
  const order = []
  const mismatch = []
  let lastPosition = -1

  for (const [expectedIndex, step] of expected.entries()) {
    let found = -1
    for (let index = 0; index < actual.length; index += 1) {
      if (!used[index] && identityMatch(step, actual[index])) {
        found = index
        break
      }
    }
    if (found === -1) {
      missing.push({ step: step.step, tool: step.tool })
      continue
    }

    if (found < lastPosition) {
      order.push({ step: step.step, tool: step.tool, expectedAt: expectedIndex, foundAt: found, skipped: [] })
    } else if (found > lastPosition + 1) {
      const crossed = []
      for (let index = lastPosition + 1; index < found; index += 1) {
        if (!used[index]) crossed.push(actual[index].tool)
      }
      order.push({ step: step.step, tool: step.tool, expectedAt: expectedIndex, foundAt: found, skipped: crossed })
    }

    used[found] = true
    lastPosition = Math.max(lastPosition, found)

    if (step.expected.resultHash) {
      const hit = actual[found]
      if (!hit.resultHash) {
        mismatch.push({
          step: step.step,
          tool: step.tool,
          expectedHash: step.expected.resultHash,
          actualHash: '',
          reason: 'missing-result',
        })
      } else if (hit.resultHash !== step.expected.resultHash) {
        mismatch.push({
          step: step.step,
          tool: step.tool,
          expectedHash: step.expected.resultHash,
          actualHash: hit.resultHash,
          reason: 'result-mismatch',
        })
      }
    }
  }

  const unexpected = actual
    .filter((_item, index) => !used[index])
    .map((item) => ({ index: item.index, tool: item.tool }))

  const counts = {
    missing: missing.length,
    order: order.length,
    mismatch: mismatch.length,
    unexpected: unexpected.length,
  }
  return {
    ok: Object.values(counts).every((count) => count === 0),
    expected: expected.length,
    actual: actual.length,
    counts,
    missing,
    order,
    mismatch,
    unexpected,
  }
}

/**
 * Parse an actual-results file body: a JSON array, an object with
 * `actual`/`events`/`steps`, one JSON object, or JSONL.
 */
export function parseReplayText(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (!trimmed) return []
  try {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed)) return parsed
    if (isPlainObject(parsed)) {
      for (const key of ['actual', 'events', 'steps']) {
        if (Array.isArray(parsed[key])) return parsed[key]
      }
      return [parsed]
    }
    return []
  } catch {
    // Not one JSON document; try JSONL below.
  }
  return trimmed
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
