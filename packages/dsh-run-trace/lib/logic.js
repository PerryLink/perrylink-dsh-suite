/**
 * Pure run-trace analysis. No DSH imports, so `node --test` can run this
 * without an installed Harness.
 *
 * A trace is an array of loosely shaped events:
 *   { ts, type, tool, status: 'ok' | 'error', durationMs, tokensIn, tokensOut, error }
 * Every function tolerates malformed events (null, strings, bad numbers).
 */

export const CATEGORIES = Object.freeze([
  'timeout',
  'permission',
  'tool',
  'model',
  'context',
  'unknown',
])

const TOOL_TYPES = new Set([
  'tool',
  'tool_call',
  'tool-call',
  'tool_use',
  'tool-use',
  'function_call',
  'function-call',
])

/**
 * Classification order matters: a tool failure caused by an expired
 * permission is a permission failure, not a tool failure.
 */
const CATEGORY_PATTERNS = [
  ['timeout', /timeout|timed?[ _-]?out|deadline(?: exceeded)?|etimedout|esockettimedout|超时|逾时/i],
  ['permission', /permission|forbidden|unauthori[sz]ed|access denied|not (?:authorized|allowed)|eacces|eperm|\b401\b|\b403\b|权限|拒绝访问|无权限/i],
  ['context', /context (?:window|length|limit)|maximum context|too many tokens|token limit|prompt is too long|input is too long|上下文|超出(?:最大)?长度|长度超限/i],
  ['model', /\bmodel\b|rate limit|too many requests|\b429\b|overloaded|capacity|upstream error|\bllm\b|模型|限流|过载/i],
  ['tool', /\btool\b|command failed|exit code|enoent|no such file|not found|工具|命令失败|未找到/i],
]

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function looksLikeEvent(value) {
  if (!isPlainObject(value)) return false
  return ['ts', 'type', 'tool', 'status', 'durationMs', 'tokensIn', 'tokensOut', 'error']
    .some((key) => Object.hasOwn(value, key))
}

function eventList(events) {
  if (Array.isArray(events)) return events
  if (isPlainObject(events) && Array.isArray(events.events)) return events.events
  if (looksLikeEvent(events)) return [events]
  return []
}

/**
 * Flatten every error-ish field on an event into one searchable string.
 * Non-object events are accepted as their own message.
 */
export function errorText(event) {
  if (typeof event === 'string') return event.trim()
  if (!isPlainObject(event)) return ''
  const parts = []
  for (const key of ['error', 'message', 'errorMessage', 'detail', 'reason', 'code', 'errorType']) {
    const value = event[key]
    if (typeof value === 'string' && value.trim()) parts.push(value.trim())
    if (!isPlainObject(value)) continue
    for (const nestedKey of ['message', 'detail', 'code', 'type', 'name']) {
      const nested = value[nestedKey]
      if (typeof nested === 'string' && nested.trim()) parts.push(nested.trim())
    }
    if (parts.length === 0) {
      try {
        parts.push(JSON.stringify(value))
      } catch {
        // Circular error objects are not useful for classification.
      }
    }
  }
  return [...new Set(parts)].join(' ')
}

function classifyText(text) {
  const value = typeof text === 'string' ? text.trim() : ''
  if (!value) return 'unknown'
  for (const [category, pattern] of CATEGORY_PATTERNS) {
    if (pattern.test(value)) return category
  }
  return 'unknown'
}

/**
 * Classify one event as timeout, permission, tool, model, context, or unknown.
 * An explicit `category` field wins; otherwise the error text is inspected
 * before the event type.
 */
export function classify(event) {
  if (typeof event === 'string') return classifyText(event)
  if (!isPlainObject(event)) return 'unknown'
  if (CATEGORIES.includes(event.category)) return event.category

  const byText = classifyText(errorText(event))
  if (byText !== 'unknown') return byText

  const type = typeof event.type === 'string' ? event.type.toLowerCase() : ''
  if (/timeout|deadline/.test(type)) return 'timeout'
  if (/permission|auth|access/.test(type)) return 'permission'
  if (/context/.test(type)) return 'context'
  if (/model|llm|provider/.test(type)) return 'model'
  if (/tool|command|function/.test(type)) return 'tool'
  return 'unknown'
}

function nonNegativeNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, value)
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value)
    if (Number.isFinite(number)) return Math.max(0, number)
  }
  return 0
}

function roundMillis(value) {
  return Math.round(value * 1000) / 1000
}

function statusOf(event) {
  const raw = typeof event.status === 'string' ? event.status.trim().toLowerCase() : ''
  if (['ok', 'success', 'succeeded', 'pass', 'passed'].includes(raw)) return 'ok'
  if (['error', 'failed', 'failure', 'fail'].includes(raw)) return 'error'
  if (!raw && errorText(event)) return 'error'
  return 'other'
}

function toolName(event) {
  if (typeof event.tool === 'string' && event.tool.trim()) return event.tool.trim()
  const type = typeof event.type === 'string' ? event.type.toLowerCase() : ''
  if (TOOL_TYPES.has(type) && typeof event.name === 'string' && event.name.trim()) return event.name.trim()
  return ''
}

function isToolCall(event) {
  if (toolName(event)) return true
  return TOOL_TYPES.has(typeof event.type === 'string' ? event.type.toLowerCase() : '')
}

/**
 * Aggregate a trace: event count, total duration, tokens, tool calls,
 * failures, status buckets, and the five slowest tools by total duration.
 */
export function summarize(events) {
  const list = eventList(events)
  const byStatus = { ok: 0, error: 0, other: 0 }
  const tools = new Map()
  let malformed = 0
  let durationMs = 0
  let tokensIn = 0
  let tokensOut = 0
  let toolCalls = 0
  let failureCount = 0

  for (const event of list) {
    if (!isPlainObject(event) || event.malformed === true) {
      malformed += 1
      continue
    }
    const status = statusOf(event)
    const duration = nonNegativeNumber(event.durationMs)
    byStatus[status] += 1
    durationMs += duration
    tokensIn += nonNegativeNumber(event.tokensIn)
    tokensOut += nonNegativeNumber(event.tokensOut)
    if (isToolCall(event)) toolCalls += 1
    if (status === 'error') failureCount += 1

    const name = toolName(event) || (isToolCall(event) ? '(unnamed)' : '')
    if (!name) continue
    const entry = tools.get(name) ?? {
      tool: name,
      calls: 0,
      durationMs: 0,
      maxDurationMs: 0,
      failures: 0,
    }
    entry.calls += 1
    entry.durationMs += duration
    entry.maxDurationMs = Math.max(entry.maxDurationMs, duration)
    if (status === 'error') entry.failures += 1
    tools.set(name, entry)
  }

  const slowestTools = [...tools.values()]
    .map((entry) => ({ ...entry, durationMs: roundMillis(entry.durationMs) }))
    .sort((a, b) => b.durationMs - a.durationMs
      || b.calls - a.calls
      || a.tool.localeCompare(b.tool))
    .slice(0, 5)

  return {
    total: list.length,
    malformed,
    durationMs: roundMillis(durationMs),
    tokensIn,
    tokensOut,
    toolCalls,
    failures: failureCount,
    byStatus,
    slowestTools,
  }
}

/**
 * Return failed events with a category for each failure, plus per-category
 * counts. Bad entries are skipped rather than throwing.
 */
export function failures(events) {
  const list = eventList(events)
  const byCategory = Object.fromEntries(CATEGORIES.map((category) => [category, 0]))
  const items = []

  list.forEach((event, index) => {
    if (!isPlainObject(event) || event.malformed === true) return
    if (statusOf(event) !== 'error') return
    const category = classify(event)
    byCategory[category] += 1
    items.push({
      index,
      ts: typeof event.ts === 'string' ? event.ts : '',
      type: typeof event.type === 'string' ? event.type : '',
      tool: toolName(event),
      status: 'error',
      category,
      durationMs: nonNegativeNumber(event.durationMs),
      error: errorText(event).slice(0, 1000),
    })
  })

  return { total: items.length, byCategory, items }
}

/**
 * Parse a trace file body. Accepts a JSON array, an object with an `events`
 * array, a single event object, or JSONL. Unparseable JSONL lines become
 * `null` so `summarize` can report them as malformed.
 */
export function parseTraceText(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (!trimmed) return []

  try {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed)) return parsed
    if (isPlainObject(parsed) && Array.isArray(parsed.events)) return parsed.events
    if (looksLikeEvent(parsed)) return [parsed]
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
