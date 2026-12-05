/**
 * Pure contract-obligation logic. No DSH imports.
 *
 * `extractObligations` scans contract text for clauses that carry an
 * obligation ("应/须/负责", "shall/must") or a deadline ("within N days",
 * an absolute date). `ledgerAdd`/`ledgerDue` maintain a small deadline ledger.
 */

const PARTY_CN = /(甲方|乙方|丙方|丁方|买方|卖方|发包人|承包人|供应商|采购人|服务方|服务商|委托方|受托方|承租方|出租方|借款方|贷款方|双方|各方)/
const PARTY_EN = /\b(Party\s+[A-D]|Buyer|Seller|Supplier|Vendor|Contractor|Client|Customer|Licensor|Licensee|Employer|Consultant)\b/i

const MODAL = /(?:(?<![供响反适对回相应])应(?!答|用|急|收|变|力|届|邀|聘|试|激|验))|(?<![胡])须|负责|\b(?:shall|must|is required to|are required to|is responsible for|are responsible for|undertakes? to|agrees? to)\b/i

const DEADLINE_PATTERNS = [
  /\bwithin\s+\d+\s+(?:business\s+|calendar\s+)?days?\b/i,
  /\b(?:by|before)\s+(?:[A-Z][a-z]+\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})/i,
  /\d{4}\s*[年\-/.]\s*\d{1,2}\s*[月\-/.]\s*\d{1,2}\s*日?/,
  /\d{1,2}\s*月\s*\d{1,2}\s*日/,
  /\d+\s*(?:个)?(?:工作日|自然日|日历日|天|日)\s*(?:内|以内)/,
]

const LEADING_MODAL = /^(?:应当|应于|应在|应自|应按照|应承担|应提供|应完成|应负责|应及时|应确保|应遵守|应提交|应支付|应履行|应保证|应赔偿|应通知|应配合|应保守|应予以|应|必须|须于|须在|须按|须承担|须提供|须|负责|shall|must|is required to|are required to|is responsible for|are responsible for|undertakes? to|agrees? to)\s*/i

const SENTENCE_SPLIT = /(?<=[。；;！？!?])|(?<=\.)\s+(?=[A-Z])/
const MAX_CLAUSE = 400
const MIN_DATE_ONLY_CLAUSE = 12
const DEFAULT_DUE_DAYS = 14
const DAY_MS = 86400000

const MONTHS = Object.freeze({
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  sept: 9,
  oct: 10,
  nov: 11,
  dec: 12,
})

function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  return null
}

function startOfUtcDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

function isoDay(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return date.toISOString().slice(0, 10)
}

function addDaysIso(base, days) {
  const start = startOfUtcDay(base)
  return new Date(start.getTime() + days * DAY_MS).toISOString().slice(0, 10)
}

/**
 * Parse a deadline expression into `{ dueAt, days, raw }`.
 *
 * Absolute dates become `YYYY-MM-DD`. Relative expressions ("30日内",
 * "within 15 business days") become `days` plus a provisional `dueAt` counted
 * from `now`; business days are treated as calendar days.
 */
export function parseDeadline(value, now) {
  const raw = typeof value === 'string' ? value.trim() : ''
  const base = toDate(now) ?? new Date()
  if (!raw) return { dueAt: null, days: null, raw }

  const relative = /(\d+)\s*(?:个)?\s*(?:工作日|自然日|日历日|天|日)\s*(?:内|以内)/.exec(raw)
  if (relative) {
    const days = Number(relative[1])
    if (Number.isFinite(days) && days >= 0) {
      return { dueAt: addDaysIso(base, days), days, raw }
    }
  }
  const english = /\b(?:within\s+)?(\d+)\s+(?:business\s+|calendar\s+)?days?\b/i.exec(raw)
  if (english) {
    const days = Number(english[1])
    if (Number.isFinite(days) && days >= 0) {
      return { dueAt: addDaysIso(base, days), days, raw }
    }
  }

  const absolute = /(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})\s*日?/.exec(raw)
  if (absolute) {
    const dueAt = isoDay(Number(absolute[1]), Number(absolute[2]), Number(absolute[3]))
    if (dueAt) return { dueAt, days: null, raw }
  }
  const monthDay = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(raw)
  if (monthDay) {
    const dueAt = isoDay(base.getUTCFullYear(), Number(monthDay[1]), Number(monthDay[2]))
    if (dueAt) return { dueAt, days: null, raw }
  }
  const namedMonth = /\b([A-Z][a-z]+)\s+(\d{1,2}),?\s+(\d{4})\b/.exec(raw)
  if (namedMonth) {
    const month = MONTHS[namedMonth[1].toLowerCase()]
    if (month) {
      const dueAt = isoDay(Number(namedMonth[3]), month, Number(namedMonth[2]))
      if (dueAt) return { dueAt, days: null, raw }
    }
  }
  return { dueAt: null, days: null, raw }
}

function splitSegments(text) {
  const segments = []
  const lines = String(text).split(/\r?\n/)
  lines.forEach((line, index) => {
    for (const part of line.split(SENTENCE_SPLIT)) {
      const value = part.trim()
      if (value) segments.push({ text: value, line: index + 1 })
    }
  })
  return segments
}

function detectParty(text) {
  const chinese = PARTY_CN.exec(text)
  const english = PARTY_EN.exec(text)
  if (chinese && english) return chinese.index <= english.index ? chinese[1] : english[1]
  const match = chinese ?? english
  return match ? match[1] : ''
}

function findDeadline(text) {
  let best = null
  for (const pattern of DEADLINE_PATTERNS) {
    const match = pattern.exec(text)
    if (match && (best === null || match.index < best.index)) best = match
  }
  return best ? best[0].trim() : ''
}

function cleanObligation(clause, party, deadline) {
  let value = clause
  value = value.replace(/^\s*第[一二三四五六七八九十百0-9]+条\s*/, '')
  if (party) value = value.split(party).join('')
  if (deadline) value = value.split(deadline).join('')
  value = value.replace(/^(?:the|a|an)\s+/i, '')
  value = value.replace(LEADING_MODAL, '')
  value = value.replace(/^(?:于|在|自|from|on|by|before)\s*/i, '')
  value = value.replace(/^(?:之?前|以前|内|以内|after|before)\s*/i, '')
  value = value.replace(/^[\s，,、:：;；.。的]+/, '')
  value = value.replace(/[。；;.\s]+$/, '')
  return value.replace(/\s+/g, ' ').trim()
}

/**
 * Extract obligation clauses with the party, deadline, and 1-based line.
 * Clauses that carry only a date are kept only when they are long enough to be
 * a real clause rather than a date heading.
 */
export function extractObligations(text) {
  if (typeof text !== 'string' || text.trim() === '') return []
  const items = []
  for (const segment of splitSegments(text)) {
    const clause = segment.text
    const hasModal = MODAL.test(clause)
    const deadline = findDeadline(clause)
    if (!hasModal && !deadline) continue
    if (!hasModal && clause.replace(/\s+/g, '').length < MIN_DATE_ONLY_CLAUSE) continue
    const party = detectParty(clause)
    const obligation = cleanObligation(clause, party, deadline)
    if (!obligation) continue
    items.push({
      party,
      obligation,
      deadline,
      clause: clause.length > MAX_CLAUSE ? `${clause.slice(0, MAX_CLAUSE)}…` : clause,
      line: segment.line,
    })
  }
  return items
}

function normalizeItem(raw, index) {
  const item = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  return {
    id: typeof item.id === 'string' && item.id ? item.id : `OBL-${String(index + 1).padStart(4, '0')}`,
    party: String(item.party ?? ''),
    obligation: String(item.obligation ?? ''),
    deadline: String(item.deadline ?? ''),
    dueAt: typeof item.dueAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.dueAt) ? item.dueAt : null,
    clause: String(item.clause ?? item.obligation ?? ''),
    line: Number.isFinite(Number(item.line)) && Number(item.line) > 0 ? Math.floor(Number(item.line)) : null,
    status: ['open', 'done', 'waived'].includes(item.status) ? item.status : 'open',
    addedAt: typeof item.addedAt === 'string' ? item.addedAt : '',
  }
}

/** Normalize a ledger object (or a bare items array); malformed items are dropped. */
export function normalizeLedger(input) {
  const source = input && typeof input === 'object' ? input : {}
  const rawItems = Array.isArray(source) ? source : Array.isArray(source.items) ? source.items : []
  return {
    version: Number(source.version ?? 1),
    items: rawItems
      .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
      .map(normalizeItem),
  }
}

function itemKey(item) {
  return [item.party, item.obligation, item.deadline]
    .map((value) => String(value ?? '').trim().toLowerCase())
    .join('|')
}

function nextSequence(items) {
  let max = 0
  for (const item of items) {
    const match = /(\d+)$/.exec(item.id ?? '')
    if (match) max = Math.max(max, Number(match[1]))
  }
  return max + 1
}

/**
 * Append obligations to a ledger without mutating the input. Duplicates
 * (same party + obligation + deadline) are skipped. Absolute deadlines and
 * relative deadlines anchored at `addedAt` get a `dueAt`.
 */
export function ledgerAdd(ledgerInput, items) {
  const ledger = normalizeLedger(ledgerInput)
  const incoming = Array.isArray(items)
    ? items.filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    : []
  const seen = new Set(ledger.items.map(itemKey))
  const added = []
  let sequence = nextSequence(ledger.items)
  const now = new Date().toISOString()

  for (const raw of incoming) {
    const obligation = String(raw.obligation ?? '').trim()
    const clause = String(raw.clause ?? obligation).trim()
    if (!obligation && !clause) continue
    const party = String(raw.party ?? '').trim()
    const deadline = String(raw.deadline ?? '').trim()
    const key = itemKey({ party, obligation: obligation || clause, deadline })
    if (seen.has(key)) continue
    seen.add(key)
    const addedAt = typeof raw.addedAt === 'string' && raw.addedAt ? raw.addedAt : now
    const parsed = parseDeadline(deadline, addedAt)
    added.push({
      id: `OBL-${String(sequence).padStart(4, '0')}`,
      party,
      obligation: obligation || clause,
      deadline,
      dueAt: parsed.dueAt,
      clause,
      line: Number.isFinite(Number(raw.line)) && Number(raw.line) > 0 ? Math.floor(Number(raw.line)) : null,
      status: ['open', 'done', 'waived'].includes(raw.status) ? raw.status : 'open',
      addedAt,
    })
    sequence += 1
  }

  return {
    ledger: { version: ledger.version, items: [...ledger.items, ...added] },
    added,
    skipped: incoming.length - added.length,
  }
}

function parseIsoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * Return open obligations due within `days` of `now`, including overdue ones.
 * Items without a parseable `dueAt` (unknown or purely relative deadlines that
 * were never anchored) are omitted. Results carry `daysLeft` and `overdue`.
 */
export function ledgerDue(ledgerInput, options = {}) {
  const ledger = normalizeLedger(ledgerInput)
  const base = toDate(options.now) ?? new Date()
  const requested = Number(options.days)
  const days = Number.isFinite(requested) ? Math.max(0, Math.floor(requested)) : DEFAULT_DUE_DAYS
  const baseDay = startOfUtcDay(base)
  const due = []
  for (const item of ledger.items) {
    if (item.status !== 'open' || !item.dueAt) continue
    const date = parseIsoDay(item.dueAt)
    if (!date) continue
    const daysLeft = Math.round((date.getTime() - baseDay.getTime()) / DAY_MS)
    if (daysLeft > days) continue
    due.push({ ...item, daysLeft, overdue: daysLeft < 0 })
  }
  return due.sort((a, b) => a.daysLeft - b.daysLeft || a.id.localeCompare(b.id))
}
