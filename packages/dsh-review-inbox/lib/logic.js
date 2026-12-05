/**
 * Pure review-queue logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 */

export const STATUSES = Object.freeze(['pending', 'approved', 'rejected'])
export const RISKS = Object.freeze(['low', 'medium', 'high', 'critical'])

const RISK_ORDER = Object.freeze({ low: 1, medium: 2, high: 3, critical: 4 })

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function toTime(value) {
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value) {
    const ms = Date.parse(value)
    return Number.isFinite(ms) ? ms : Number.NaN
  }
  return Number.NaN
}

function normalizeComment(value) {
  if (typeof value === 'string') return { at: '', decision: 'note', note: value.trim() }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return {
    at: text(value.at) || text(value.now),
    decision: text(value.decision) || 'note',
    note: text(value.note),
  }
}

function normalizeComments(value) {
  if (!Array.isArray(value)) return []
  return value.map(normalizeComment).filter(Boolean)
}

/** Normalize one item and fill safe defaults for malformed fields. */
export function normalizeItem(item, fallbackId = '') {
  const raw = item && typeof item === 'object' && !Array.isArray(item) ? item : {}
  const risk = text(raw.risk).toLowerCase()
  const status = text(raw.status).toLowerCase()
  return {
    id: text(raw.id) || text(fallbackId) || 'rev-1',
    title: text(raw.title) || '(untitled)',
    sessionId: text(raw.sessionId),
    risk: RISKS.includes(risk) ? risk : 'medium',
    assignee: text(raw.assignee),
    slaDue: text(raw.slaDue),
    status: STATUSES.includes(status) ? status : 'pending',
    createdAt: text(raw.createdAt),
    comments: normalizeComments(raw.comments),
  }
}

/** Normalize a queue and drop non-object items. */
export function normalizeQueue(queue) {
  const base = queue && typeof queue === 'object' && !Array.isArray(queue) ? queue : {}
  const items = Array.isArray(base.items)
    ? base.items
      .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
      .map((item, index) => normalizeItem(item, `rev-${index + 1}`))
    : []
  return { ...base, items }
}

/** True only for a pending item whose SLA deadline is before `now`. */
export function isOverdue(item, now) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false
  const status = text(item.status).toLowerCase() || 'pending'
  if (status !== 'pending') return false
  const due = toTime(item.slaDue)
  if (!Number.isFinite(due)) return false
  const reference = now === undefined ? Date.now() : toTime(now)
  if (!Number.isFinite(reference)) return false
  return due < reference
}

/**
 * Append one item. A duplicate explicit id replaces the existing item in
 * place and keeps its comments when the new item carries none.
 */
export function enqueue(queue, item) {
  const current = normalizeQueue(queue)
  const raw = item && typeof item === 'object' && !Array.isArray(item) ? item : {}
  let fallbackId = ''
  if (!text(raw.id)) {
    const used = new Set(current.items.map((entry) => entry.id))
    let seq = current.items.length + 1
    do {
      fallbackId = `rev-${seq}`
      seq += 1
    } while (used.has(fallbackId))
  }
  const normalized = normalizeItem(raw, fallbackId)
  const index = current.items.findIndex((entry) => entry.id === normalized.id)
  if (index >= 0) {
    const existing = current.items[index]
    const merged = {
      ...normalized,
      comments: normalized.comments.length > 0 ? normalized.comments : existing.comments,
    }
    const items = current.items.slice()
    items[index] = merged
    return { queue: { ...current, items }, item: merged, added: false }
  }
  return {
    queue: { ...current, items: [...current.items, normalized] },
    item: normalized,
    added: true,
  }
}

function compareItems(left, right) {
  const risk = (RISK_ORDER[right.risk] ?? 0) - (RISK_ORDER[left.risk] ?? 0)
  if (risk !== 0) return risk
  const leftDue = toTime(left.slaDue)
  const rightDue = toTime(right.slaDue)
  if (Number.isFinite(leftDue) && Number.isFinite(rightDue) && leftDue !== rightDue) {
    return leftDue - rightDue
  }
  return left.id.localeCompare(right.id)
}

/**
 * Filter items by status, assignee, and overdue flag, then sort by risk and
 * then by SLA deadline.
 */
export function listItems(queue, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const status = text(opts.status).toLowerCase()
  const assignee = text(opts.assignee)
  let items = normalizeQueue(queue).items
  if (status) items = items.filter((item) => item.status === status)
  if (assignee) items = items.filter((item) => item.assignee === assignee)
  if (opts.overdue === true) items = items.filter((item) => isOverdue(item, opts.now))
  if (opts.overdue === false) items = items.filter((item) => !isOverdue(item, opts.now))
  return items.slice().sort(compareItems)
}

/** Count filtered items, overdue items, and per-assignee totals. */
export function summarizeQueue(queue, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const items = listItems(queue, opts)
  const groups = new Map()
  const statuses = new Map()
  let overdue = 0
  for (const item of items) {
    const late = isOverdue(item, opts.now)
    if (late) overdue += 1
    const assignee = item.assignee || '(unassigned)'
    const group = groups.get(assignee) ?? { assignee, count: 0, overdue: 0 }
    group.count += 1
    if (late) group.overdue += 1
    groups.set(assignee, group)
    statuses.set(item.status, (statuses.get(item.status) ?? 0) + 1)
  }
  return {
    items,
    total: items.length,
    overdue,
    byAssignee: [...groups.values()].sort(
      (left, right) => right.count - left.count || left.assignee.localeCompare(right.assignee),
    ),
    byStatus: [...statuses.entries()]
      .map(([status, count]) => ({ status, count }))
      .sort((left, right) => right.count - left.count || left.status.localeCompare(right.status)),
  }
}

/**
 * Record a decision. `approve` and `reject` change status; `defer` only
 * appends a comment and keeps the item pending.
 */
export function decide(queue, options = {}) {
  const current = normalizeQueue(queue)
  const opts = options && typeof options === 'object' ? options : {}
  const id = text(opts.id)
  const choice = text(opts.decision).toLowerCase()
  const index = id ? current.items.findIndex((entry) => entry.id === id) : -1
  if (index < 0) return { queue: current, item: null, changed: false, error: 'not-found' }
  const mapped = choice === 'approve'
    ? 'approved'
    : choice === 'reject'
      ? 'rejected'
      : choice === 'defer'
        ? 'pending'
        : ''
  if (!mapped) {
    return { queue: current, item: current.items[index], changed: false, error: 'invalid-decision' }
  }
  const existing = current.items[index]
  const updated = {
    ...existing,
    status: mapped,
    comments: [...existing.comments, { at: text(opts.now), decision: choice, note: text(opts.note) }],
  }
  const items = current.items.slice()
  items[index] = updated
  return { queue: { ...current, items }, item: updated, changed: true, error: null }
}
