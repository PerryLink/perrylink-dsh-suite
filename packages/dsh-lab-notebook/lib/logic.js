/**
 * Pure lab-notebook logic: JSONL entries with ids, timestamps, tags, and
 * attachments. No DSH imports and no filesystem access, so `node --test` runs
 * without an installed Harness.
 */

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function hash32(text) {
  let hash = 0x811c9dc5
  const input = String(text)
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function isoOrNull(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString()
  if (typeof value === 'number') return Number.isFinite(value) ? new Date(value).toISOString() : null
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null
  }
  return null
}

function normalizeList(value) {
  const values = typeof value === 'string' ? value.split(/[,;]/) : Array.isArray(value) ? value : []
  return values
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
}

function dedupe(values, caseInsensitive) {
  const seen = new Set()
  const result = []
  for (const value of values) {
    const key = caseInsensitive ? value.toLowerCase() : value
    if (seen.has(key)) continue
    seen.add(key)
    result.push(value)
  }
  return result
}

function tagsOf(entry) {
  return Array.isArray(entry?.tags) ? entry.tags.filter((tag) => typeof tag === 'string') : []
}

function isEntry(entry) {
  return isObject(entry)
    && typeof entry.id === 'string'
    && typeof entry.ts === 'string'
    && typeof entry.title === 'string'
}

function byTime(a, b) {
  const left = Date.parse(a.ts)
  const right = Date.parse(b.ts)
  if (!Number.isFinite(left) && !Number.isFinite(right)) return 0
  if (!Number.isFinite(left)) return 1
  if (!Number.isFinite(right)) return -1
  return left - right
}

/**
 * Append a normalized entry. Returns a new array; the input is never mutated.
 * A blank title or a non-object rejects the entry by returning a copy.
 */
export function addEntry(entries, input, now) {
  const list = Array.isArray(entries) ? entries.slice() : []
  if (!isObject(input)) return list
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  if (!title) return list
  const ts = isoOrNull(input.ts) ?? isoOrNull(now) ?? new Date().toISOString()
  const body = typeof input.body === 'string' ? input.body.trim() : ''
  const tags = dedupe(normalizeList(input.tags), true)
  const attachments = dedupe(normalizeList(input.attachments), false)
  const explicitId = typeof input.id === 'string' ? input.id.trim() : ''
  const baseId = explicitId || `lab-${hash32(`${ts}|${title}|${body}`)}`
  let id = baseId
  let suffix = 2
  while (list.some((entry) => entry && entry.id === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }
  list.push({ id, ts, title, body, tags, attachments })
  return list
}

/**
 * Filter entries by tag (case-insensitive exact match), free text
 * (case-insensitive substring of title, body, tags, and attachments), and an
 * inclusive ISO date range. Results are chronological.
 */
export function queryEntries(entries, filter = {}) {
  const list = Array.isArray(entries) ? entries : []
  const opts = isObject(filter) ? filter : {}
  const tag = typeof opts.tag === 'string' ? opts.tag.trim().toLowerCase() : ''
  const text = typeof opts.text === 'string' ? opts.text.trim().toLowerCase() : ''
  const from = isoOrNull(opts.from)
  const to = isoOrNull(opts.to)
  const fromMs = from ? Date.parse(from) : null
  const toMs = to ? Date.parse(to) : null

  return list.filter((entry) => {
    if (!isEntry(entry)) return false
    const tags = tagsOf(entry)
    if (tag && !tags.some((value) => value.toLowerCase() === tag)) return false
    if (text) {
      const attachments = Array.isArray(entry.attachments) ? entry.attachments.filter((item) => typeof item === 'string') : []
      const haystack = `${entry.title} ${typeof entry.body === 'string' ? entry.body : ''} ${tags.join(' ')} ${attachments.join(' ')}`.toLowerCase()
      if (!haystack.includes(text)) return false
    }
    if (fromMs !== null || toMs !== null) {
      const time = Date.parse(entry.ts)
      if (!Number.isFinite(time)) return false
      if (fromMs !== null && time < fromMs) return false
      if (toMs !== null && time > toMs) return false
    }
    return true
  }).sort(byTime)
}

function oneLine(value) {
  return String(value ?? '').replace(/\r?\n/g, ' ').trim()
}

function mdInline(value) {
  return String(value).replace(/`/g, "'")
}

/** Export entries as a chronological Markdown notebook. */
export function exportMarkdown(entries) {
  const list = (Array.isArray(entries) ? entries : []).filter(isEntry).slice().sort(byTime)
  const lines = ['# Lab notebook', '', `${list.length} ${list.length === 1 ? 'entry' : 'entries'}.`, '']
  if (list.length === 0) {
    lines.push('_No entries._', '')
    return lines.join('\n')
  }
  for (const entry of list) {
    lines.push(`## ${oneLine(entry.title)}`, '')
    const meta = [`- **ID:** ${entry.id}`, `- **Time:** ${entry.ts}`]
    const tags = tagsOf(entry)
    if (tags.length > 0) meta.push(`- **Tags:** ${tags.map((tag) => `\`${mdInline(tag)}\``).join(', ')}`)
    lines.push(...meta, '')
    if (typeof entry.body === 'string' && entry.body.trim()) lines.push(entry.body.trim(), '')
    const attachments = Array.isArray(entry.attachments)
      ? entry.attachments.filter((item) => typeof item === 'string' && item.trim())
      : []
    if (attachments.length > 0) {
      lines.push('**Attachments**', '')
      for (const attachment of attachments) lines.push(`- \`${mdInline(attachment)}\``)
      lines.push('')
    }
  }
  return `${lines.join('\n').trimEnd()}\n`
}
