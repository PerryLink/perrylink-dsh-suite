/**
 * Pure task-handoff logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 *
 * A handoff is:
 *   { id, task, from, to, context: { goal, done, pending, files, decisions },
 *     createdAt, status, acceptedAt, acceptedBy }
 */

import crypto from 'node:crypto'

const STATUSES = ['pending', 'accepted']

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function unique(values) {
  return [...new Set(values)]
}

function textList(value) {
  if (Array.isArray(value)) {
    return unique(value
      .map((item) => {
        if (typeof item === 'string') return item.trim()
        if (isPlainObject(item)) return text(item.path) || text(item.name)
        return ''
      })
      .filter(Boolean))
  }
  const single = text(value)
  return single ? [single] : []
}

function makeId(seed) {
  return `ho-${crypto.createHash('sha256').update(seed).digest('hex').slice(0, 10)}`
}

function normalizeContext(value) {
  const context = isPlainObject(value) ? value : {}
  return {
    goal: text(context.goal),
    done: textList(context.done),
    pending: textList(context.pending),
    files: textList(context.files),
    decisions: textList(context.decisions),
  }
}

/**
 * Normalize a handoff. Returns `null` when the required task is missing;
 * every other field is defaulted so malformed records remain readable.
 */
export function createHandoff(input) {
  if (!isPlainObject(input)) return null
  const task = text(input.task)
  if (!task) return null
  const createdAt = text(input.createdAt) || new Date().toISOString()
  const status = STATUSES.includes(input.status) ? input.status : 'pending'
  return {
    id: text(input.id) || makeId(`${task}|${text(input.from)}|${text(input.to)}|${createdAt}`),
    task,
    from: text(input.from),
    to: text(input.to),
    context: normalizeContext(input.context),
    createdAt,
    status,
    acceptedAt: status === 'accepted' ? text(input.acceptedAt) || null : null,
    acceptedBy: status === 'accepted' ? text(input.acceptedBy) || null : null,
  }
}

/**
 * Mark a handoff accepted. Idempotent: an already accepted handoff is
 * returned unchanged, preserving its original acceptance time.
 */
export function acceptHandoff(handoff, input = {}) {
  const normalized = createHandoff(handoff)
  if (!normalized) return null
  if (normalized.status === 'accepted') return normalized
  const acceptedAt = text(input?.acceptedAt) || new Date().toISOString()
  const acceptedBy = text(input?.acceptedBy) || text(input?.by) || normalized.to
  return {
    ...normalized,
    status: 'accepted',
    acceptedAt,
    acceptedBy: acceptedBy || null,
  }
}

/**
 * Normalize a store (`{ version, handoffs }` or a bare array). Duplicate ids
 * keep the last record.
 */
export function normalizeStore(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.handoffs)
      ? input.handoffs
      : []
  const byId = new Map()
  for (const raw of source) {
    const handoff = createHandoff(raw)
    if (handoff) byId.set(handoff.id, handoff)
  }
  const version = Number.isInteger(input?.version) && input.version > 0 ? input.version : 1
  return { version, handoffs: [...byId.values()] }
}

/**
 * Filter and sort handoffs, newest first. `limit` defaults to 50 and is
 * capped at 200.
 */
export function listHandoffs(store, options = {}) {
  let handoffs = normalizeStore(store).handoffs
  const status = text(options.status)
  if (status) handoffs = handoffs.filter((handoff) => handoff.status === status)
  const to = text(options.to).toLowerCase()
  if (to) handoffs = handoffs.filter((handoff) => handoff.to.toLowerCase() === to)
  const from = text(options.from).toLowerCase()
  if (from) handoffs = handoffs.filter((handoff) => handoff.from.toLowerCase() === from)
  const query = text(options.q ?? options.text).toLowerCase()
  if (query) {
    handoffs = handoffs.filter((handoff) => (
      handoff.task.toLowerCase().includes(query)
      || handoff.context.goal.toLowerCase().includes(query)
      || handoff.context.files.some((file) => file.toLowerCase().includes(query))
    ))
  }
  const rawLimit = Number(options.limit)
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(200, Math.trunc(rawLimit))
    : 50
  return handoffs
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
    .slice(0, limit)
}

/**
 * Render one handoff as Markdown for a human or another agent. Returns an
 * empty string for an invalid record.
 */
export function summarizeHandoff(handoff) {
  const normalized = createHandoff(handoff)
  if (!normalized) return ''
  const list = (items) => (items.length > 0
    ? items.map((item) => `- ${item}`).join('\n')
    : '_None recorded._')
  const lines = [
    `# Handoff: ${normalized.task}`,
    '',
    `- **Status:** ${normalized.status}`,
    `- **From → To:** ${normalized.from || '(unspecified)'} → ${normalized.to || '(unspecified)'}`,
    `- **Created:** ${normalized.createdAt}`,
  ]
  if (normalized.acceptedAt) {
    lines.push(`- **Accepted:** ${normalized.acceptedAt}${normalized.acceptedBy ? ` by ${normalized.acceptedBy}` : ''}`)
  }
  lines.push(
    '',
    '## Goal',
    '',
    normalized.context.goal || '_No goal recorded._',
    '',
    '## Done',
    '',
    list(normalized.context.done),
    '',
    '## Pending',
    '',
    list(normalized.context.pending),
    '',
    '## Files',
    '',
    list(normalized.context.files),
    '',
    '## Decisions',
    '',
    list(normalized.context.decisions),
    '',
  )
  return lines.join('\n')
}
