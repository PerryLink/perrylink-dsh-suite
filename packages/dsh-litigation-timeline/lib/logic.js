/**
 * Pure litigation-timeline logic. No DSH imports.
 *
 * Dates are recognised in ISO (`2026-01-02`), Chinese (`2026年1月2日`), and
 * English (`Jan 2, 2026`, `2 January 2026`) forms. Events are plain objects
 * `{ date, text, raw, line, index }`.
 */

export const DATE_FORMATS = ['YYYY-MM-DD', 'YYYY年M月D日', 'Mon D, YYYY', 'D Mon YYYY']

const MONTHS = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
}

const MONTH_PATTERN = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?'

const ISO_RE = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g
const CN_RE = /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g
const EN_MONTH_FIRST = new RegExp(`\\b(${MONTH_PATTERN})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, 'gi')
const EN_DAY_FIRST = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH_PATTERN})\\.?,?\\s+(\\d{4})\\b`, 'gi')

export const DEFAULT_STAGES = [
  { stage: 'filing', keywords: ['立案', '起诉', '提交起诉状', 'filing', 'filed', 'complaint'] },
  { stage: 'service', keywords: ['送达', '传票', 'service', 'served', 'summons'] },
  { stage: 'answer', keywords: ['答辩', '应诉', 'answer', 'response', 'reply'] },
  { stage: 'discovery', keywords: ['证据交换', '举证', '质证', '开示', 'discovery', 'evidence exchange', 'document production'] },
  { stage: 'trial', keywords: ['开庭', '审理', '庭审', 'hearing', 'trial'] },
  { stage: 'judgment', keywords: ['判决', '裁定', '裁决', 'judgment', 'judgement', 'verdict', 'ruling'] },
]

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

function makeIso(year, month, day) {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
  return `${y}-${pad2(m)}-${pad2(d)}`
}

function monthNumber(name) {
  return MONTHS[String(name ?? '').toLowerCase().replace(/\./g, '')] ?? null
}

function scan(line, regex, toDate) {
  const matches = []
  regex.lastIndex = 0
  let match
  while ((match = regex.exec(line)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex += 1
      continue
    }
    const date = toDate(match)
    if (date) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        date,
        raw: match[0],
      })
    }
  }
  return matches
}

function collectDateMatches(line) {
  const matches = [
    ...scan(line, ISO_RE, (match) => makeIso(match[1], match[2], match[3])),
    ...scan(line, CN_RE, (match) => makeIso(match[1], match[2], match[3])),
    ...scan(line, EN_MONTH_FIRST, (match) => makeIso(match[3], monthNumber(match[1]), match[2])),
    ...scan(line, EN_DAY_FIRST, (match) => makeIso(match[3], monthNumber(match[2]), match[1])),
  ]
  matches.sort((left, right) => left.start - right.start || right.end - left.end)
  const filtered = []
  let lastEnd = -1
  for (const match of matches) {
    if (match.start < lastEnd) continue
    filtered.push(match)
    lastEnd = match.end
  }
  return filtered
}

function cleanText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-*+•·—–:：,，;；.。、|()（）[\]【】]+/u, '')
    .replace(/[\s\-*+•·—–:：,，;；.。、|]+$/u, '')
    .trim()
}

/**
 * Extract dated events from text, in document order. Invalid calendar dates
 * are skipped; duplicate `date + text` pairs are collapsed.
 */
export function extractTimeline(text) {
  if (typeof text !== 'string' || !text.trim()) return []
  const events = []
  text.split(/\r?\n/).forEach((line, lineIndex) => {
    const matches = collectDateMatches(line)
    matches.forEach((match, matchIndex) => {
      const segmentEnd = matchIndex + 1 < matches.length ? matches[matchIndex + 1].start : line.length
      let eventText = cleanText(line.slice(match.end, segmentEnd))
      if (!eventText) {
        const prefixStart = matchIndex === 0 ? 0 : matches[matchIndex - 1].end
        eventText = cleanText(line.slice(prefixStart, match.start))
      }
      events.push({
        date: match.date,
        text: eventText,
        raw: match.raw,
        line: lineIndex + 1,
        index: match.start,
      })
    })
  })
  const seen = new Set()
  return events.filter((event) => {
    const key = `${event.date}\u0000${event.text}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function eventDate(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (iso) return makeIso(iso[1], iso[2], iso[3])
  const matches = collectDateMatches(trimmed)
  return matches.length > 0 ? matches[0].date : null
}

function eventsOf(timeline) {
  if (Array.isArray(timeline)) return timeline
  if (isPlainObject(timeline) && Array.isArray(timeline.events)) return timeline.events
  if (typeof timeline === 'string') return extractTimeline(timeline)
  return []
}

/**
 * Return a new array sorted by date (then original order). Invalid dates are
 * dropped and text is whitespace-normalised.
 */
export function sortTimeline(timeline) {
  const rows = eventsOf(timeline)
    .map((event, order) => ({ event, order }))
    .filter(({ event }) => isPlainObject(event))
    .map(({ event, order }) => ({ event, order, date: eventDate(event.date) }))
    .filter(({ date }) => date !== null)
    .sort((left, right) => left.date.localeCompare(right.date) || left.order - right.order)
  return rows.map(({ event, date }) => ({
    ...event,
    date,
    text: cleanText(event.text ?? ''),
  }))
}

function dayDiff(from, to) {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number)
  const [toYear, toMonth, toDay] = to.split('-').map(Number)
  const start = Date.UTC(fromYear, fromMonth - 1, fromDay)
  const end = Date.UTC(toYear, toMonth - 1, toDay)
  return Math.round((end - start) / 86400000)
}

function splitKeywords(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean)
  if (typeof value === 'string') return value.split(/[,，;；|、]/).map((item) => item.trim()).filter(Boolean)
  return []
}

function normalizeStages(expectedStages) {
  const raw = typeof expectedStages === 'string'
    ? splitKeywords(expectedStages)
    : Array.isArray(expectedStages)
      ? expectedStages
      : []
  return raw
    .map((item, index) => {
      if (typeof item === 'string') {
        const label = item.trim()
        return label ? { stage: label, keywords: [label] } : null
      }
      if (!isPlainObject(item)) return null
      const stage = String(item.stage ?? item.name ?? item.id ?? `stage-${index + 1}`).trim()
      if (!stage) return null
      const aliases = splitKeywords(item.aliases)
      const keywords = [...new Set([...splitKeywords(item.keywords), ...aliases, stage])]
      return { stage, keywords }
    })
    .filter(Boolean)
}

/**
 * Find the largest gaps between consecutive events and the expected litigation
 * stages that never appear in the event text.
 */
export function findGaps(timeline, expectedStages) {
  const events = sortTimeline(timeline)
  const stages = normalizeStages(expectedStages)
  const gaps = []
  for (let index = 1; index < events.length; index += 1) {
    const previous = events[index - 1]
    const current = events[index]
    gaps.push({
      from: previous.date,
      to: current.date,
      days: dayDiff(previous.date, current.date),
      fromEvent: previous.text,
      toEvent: current.text,
    })
  }
  const matchedStages = []
  const missingStages = []
  for (const stage of stages) {
    const hit = events.find((event) => {
      const text = String(event.text ?? '').toLowerCase()
      return stage.keywords.some((keyword) => text.includes(keyword.toLowerCase()))
    })
    if (hit) {
      matchedStages.push({ stage: stage.stage, date: hit.date, text: hit.text })
    } else {
      missingStages.push({ stage: stage.stage, keywords: stage.keywords })
    }
  }
  const firstDate = events[0]?.date ?? ''
  const lastDate = events[events.length - 1]?.date ?? ''
  return {
    events: events.length,
    firstDate,
    lastDate,
    spanDays: events.length > 1 ? dayDiff(firstDate, lastDate) : 0,
    gaps,
    largestGapDays: gaps.reduce((largest, gap) => Math.max(largest, gap.days), 0),
    matchedStages,
    missingStages,
    stageCoverage: stages.length > 0 ? Math.round((matchedStages.length / stages.length) * 100) : 100,
    expectedStages: stages.length,
  }
}

function escapeCell(value) {
  return String(value ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim() || '—'
}

/**
 * Render a chronological Markdown table.
 */
export function toMarkdown(timeline, options = {}) {
  const title = typeof options === 'string'
    ? options
    : String(options?.title ?? 'Litigation timeline')
  const events = sortTimeline(timeline)
  const lines = [`# ${title}`, '']
  if (events.length === 0) {
    lines.push('_No dated events found._')
    return `${lines.join('\n')}\n`
  }
  lines.push('| Date | Event |', '| --- | --- |')
  for (const event of events) {
    lines.push(`| ${event.date} | ${escapeCell(event.text)} |`)
  }
  return `${lines.join('\n')}\n`
}

function csvCell(value) {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`
  return text
}

/**
 * Render a chronological CSV with a `date,event` header. Cells that begin with
 * a spreadsheet formula character are prefixed with an apostrophe.
 */
export function toCsv(timeline) {
  const events = sortTimeline(timeline)
  const rows = [['date', 'event'], ...events.map((event) => [event.date, event.text ?? ''])]
  return `${rows.map((row) => row.map(csvCell).join(',')).join('\n')}\n`
}
