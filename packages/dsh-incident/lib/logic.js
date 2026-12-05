/**
 * Pure incident logic. No DSH imports, so `node --test` can run it without an
 * installed Harness.
 *
 * State shape:
 *   { incidents: [{ id, title, severity, status, startedAt, detectedAt,
 *                    resolvedAt, timeline: [{ ts, text }], rootCause, actions }] }
 * Every function tolerates malformed input instead of throwing.
 */

export const SEVERITIES = Object.freeze(['critical', 'high', 'medium', 'low'])
export const STATUSES = Object.freeze(['open', 'investigating', 'mitigated', 'resolved'])
export const DEFAULT_SEVERITY = 'medium'
export const DEFAULT_STATUS = 'open'

const SEVERITY_ALIASES = Object.freeze({
  sev0: 'critical',
  sev1: 'critical',
  sev2: 'high',
  sev3: 'medium',
  sev4: 'low',
  p0: 'critical',
  p1: 'critical',
  p2: 'high',
  p3: 'medium',
  p4: 'low',
  s0: 'critical',
  s1: 'critical',
  s2: 'high',
  s3: 'medium',
  s4: 'low',
  blocker: 'critical',
  urgent: 'critical',
  major: 'high',
  moderate: 'medium',
  warning: 'medium',
  warn: 'medium',
  minor: 'low',
  trivial: 'low',
  info: 'low',
  1: 'critical',
  2: 'high',
  3: 'medium',
  4: 'low',
})

const STATUS_ALIASES = Object.freeze({
  new: 'open',
  reported: 'open',
  triggered: 'open',
  investigation: 'investigating',
  triage: 'investigating',
  acknowledged: 'investigating',
  ack: 'investigating',
  in_progress: 'investigating',
  ongoing: 'investigating',
  mitigation: 'mitigated',
  monitoring: 'mitigated',
  stabilized: 'mitigated',
  closed: 'resolved',
  fixed: 'resolved',
  done: 'resolved',
  complete: 'resolved',
  completed: 'resolved',
})

const STATUS_RANK = Object.freeze({
  open: 0,
  investigating: 1,
  mitigated: 2,
  resolved: 3,
})

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function parseTime(value) {
  const raw = text(value)
  if (!raw) return null
  const parsed = Date.parse(raw)
  return Number.isFinite(parsed) ? parsed : null
}

function round(value, digits = 2) {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function severityOf(value) {
  const key = text(value).toLowerCase()
  if (!key) return ''
  if (SEVERITIES.includes(key)) return key
  return SEVERITY_ALIASES[key] ?? ''
}

function statusOf(value) {
  const key = text(value).toLowerCase()
  if (!key) return ''
  if (STATUSES.includes(key)) return key
  return STATUS_ALIASES[key] ?? ''
}

export function normalizeSeverity(value, fallback = DEFAULT_SEVERITY) {
  return severityOf(value) || fallback
}

export function normalizeStatus(value, fallback = DEFAULT_STATUS) {
  return statusOf(value) || fallback
}

export function normalizeTimeline(value, now = '') {
  if (!Array.isArray(value)) return []
  const entries = []
  for (const raw of value) {
    if (typeof raw === 'string') {
      const body = raw.trim()
      if (body) entries.push({ ts: now, text: body })
      continue
    }
    if (!isPlainObject(raw)) continue
    const body = text(raw.text) || text(raw.message) || text(raw.detail)
    if (!body) continue
    entries.push({ ts: text(raw.ts) || text(raw.timestamp) || now, text: body })
  }
  return entries
}

export function normalizeActions(value) {
  if (!Array.isArray(value)) return []
  const actions = []
  for (const raw of value) {
    if (typeof raw === 'string') {
      const body = raw.trim()
      if (body) actions.push(body)
      continue
    }
    if (!isPlainObject(raw)) continue
    const body = text(raw.text) || text(raw.title) || text(raw.action)
    if (body) actions.push(body)
  }
  return actions
}

function normalizeIncident(input, index = 0) {
  if (!isPlainObject(input)) return null
  return {
    id: text(input.id) || `INC-${index + 1}`,
    title: text(input.title) || 'Untitled incident',
    severity: normalizeSeverity(input.severity),
    status: normalizeStatus(input.status),
    startedAt: text(input.startedAt),
    detectedAt: text(input.detectedAt),
    resolvedAt: text(input.resolvedAt),
    timeline: normalizeTimeline(input.timeline),
    rootCause: text(input.rootCause),
    actions: normalizeActions(input.actions),
  }
}

/**
 * Normalize a state value into `{ incidents }`. Accepts the state object or a
 * bare incident array; drops non-object entries.
 */
export function normalizeState(input) {
  const raw = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.incidents)
      ? input.incidents
      : []
  const incidents = []
  raw.forEach((item, index) => {
    const incident = normalizeIncident(item, index)
    if (incident) incidents.push(incident)
  })
  return { incidents }
}

function nextId(incidents) {
  let max = 0
  for (const incident of incidents) {
    const match = /^INC-(\d+)$/.exec(incident.id)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `INC-${max + 1}`
}

function fail(state, error) {
  return { ok: false, error, state, incident: null, changed: [] }
}

/**
 * Open one incident. `options.now` supplies the timestamp used for defaults and
 * new timeline entries; pure logic never reads the clock.
 */
export function openIncident(stateInput, input = {}, options = {}) {
  const state = normalizeState(stateInput)
  const now = text(options.now)
  const id = text(input?.id) || nextId(state.incidents)
  if (state.incidents.some((incident) => incident.id === id)) {
    return fail(state, `incident already exists: ${id}`)
  }

  const status = input?.status === undefined ? DEFAULT_STATUS : statusOf(input.status)
  if (!status) return fail(state, `unknown status: ${input.status}`)
  const severity = input?.severity === undefined ? DEFAULT_SEVERITY : severityOf(input.severity)
  if (!severity) return fail(state, `unknown severity: ${input.severity}`)

  const startedAt = text(input?.startedAt) || now
  const detectedAt = text(input?.detectedAt) || startedAt || now
  const timeline = normalizeTimeline(input?.timeline, now)
  if (timeline.length === 0) {
    timeline.push({ ts: startedAt || now, text: 'Incident opened' })
  }

  const incident = {
    id,
    title: text(input?.title) || 'Untitled incident',
    severity,
    status,
    startedAt,
    detectedAt,
    resolvedAt: text(input?.resolvedAt) || (status === 'resolved' ? now : ''),
    timeline,
    rootCause: text(input?.rootCause),
    actions: normalizeActions(input?.actions),
  }

  return {
    ok: true,
    state: { incidents: [...state.incidents, incident] },
    incident,
    changed: ['opened'],
  }
}

/**
 * Update one incident by id. Timeline entries and actions are appended.
 * Moving to `resolved` fills `resolvedAt`; moving away clears it unless an
 * explicit `resolvedAt` is passed.
 */
export function updateIncident(stateInput, input = {}, options = {}) {
  const state = normalizeState(stateInput)
  const id = text(input?.id)
  if (!id) return fail(state, 'incident id is required')
  const index = state.incidents.findIndex((incident) => incident.id === id)
  if (index < 0) return fail(state, `incident not found: ${id}`)

  const existing = state.incidents[index]
  const now = text(options.now)
  const next = {
    ...existing,
    timeline: existing.timeline.map((entry) => ({ ...entry })),
    actions: [...existing.actions],
  }
  const changed = []

  if (input?.severity !== undefined) {
    const severity = severityOf(input.severity)
    if (!severity) return fail(state, `unknown severity: ${input.severity}`)
    if (severity !== next.severity) {
      next.severity = severity
      changed.push('severity')
    }
  }

  if (input?.status !== undefined) {
    const status = statusOf(input.status)
    if (!status) return fail(state, `unknown status: ${input.status}`)
    if (status !== next.status) {
      next.status = status
      changed.push('status')
    }
  }

  for (const field of ['title', 'rootCause', 'startedAt', 'detectedAt']) {
    if (input?.[field] === undefined) continue
    const value = text(input[field])
    if (field === 'title' && !value) continue
    if (value !== next[field]) {
      next[field] = value
      changed.push(field)
    }
  }

  if (input?.resolvedAt !== undefined) {
    const value = text(input.resolvedAt)
    if (value !== next.resolvedAt) {
      next.resolvedAt = value
      changed.push('resolvedAt')
    }
  } else if (next.status === 'resolved' && !next.resolvedAt) {
    next.resolvedAt = now
    changed.push('resolvedAt')
  } else if (next.status !== 'resolved' && existing.status === 'resolved') {
    next.resolvedAt = ''
    changed.push('resolvedAt')
  }

  const appended = Array.isArray(input?.timeline) ? normalizeTimeline(input.timeline, now) : []
  const note = text(input?.note)
  if (note) appended.push({ ts: now, text: note })
  if (appended.length > 0) {
    next.timeline.push(...appended)
    changed.push('timeline')
  }

  const actions = normalizeActions(input?.actions)
  if (actions.length > 0) {
    next.actions.push(...actions)
    changed.push('actions')
  }

  return {
    ok: true,
    state: { incidents: state.incidents.map((incident, at) => (at === index ? next : incident)) },
    incident: next,
    changed,
  }
}

function durationOf(incident) {
  const start = parseTime(incident.startedAt) ?? parseTime(incident.detectedAt)
  const end = parseTime(incident.resolvedAt)
  if (start === null || end === null || end < start) return null
  return end - start
}

function mean(values) {
  if (values.length === 0) return { measured: 0, ms: 0, hours: 0 }
  const total = values.reduce((sum, value) => sum + value, 0)
  const ms = Math.round(total / values.length)
  return { measured: values.length, ms, hours: round(ms / 3600000) }
}

/**
 * Count incidents by severity and status, and compute MTTR overall and per
 * severity from incidents marked resolved with parseable timestamps.
 */
export function summarizeIncidents(stateInput) {
  const incidents = normalizeState(stateInput).incidents
  const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 }
  const byStatus = { open: 0, investigating: 0, mitigated: 0, resolved: 0 }
  const durations = []
  const durationsBySeverity = { critical: [], high: [], medium: [], low: [] }
  const resolvedBySeverity = { critical: 0, high: 0, medium: 0, low: 0 }

  for (const incident of incidents) {
    bySeverity[incident.severity] += 1
    byStatus[incident.status] += 1
    if (incident.status !== 'resolved') continue
    resolvedBySeverity[incident.severity] += 1
    const duration = durationOf(incident)
    if (duration === null) continue
    durations.push(duration)
    durationsBySeverity[incident.severity].push(duration)
  }

  const overall = mean(durations)
  return {
    total: incidents.length,
    open: incidents.filter((incident) => incident.status !== 'resolved').length,
    resolved: byStatus.resolved,
    bySeverity,
    byStatus,
    measured: overall.measured,
    mttrMs: overall.ms,
    mttrHours: overall.hours,
    mttrBySeverity: SEVERITIES.map((severity) => {
      const mttr = mean(durationsBySeverity[severity])
      return {
        severity,
        incidents: bySeverity[severity],
        resolved: resolvedBySeverity[severity],
        measured: mttr.measured,
        mttrMs: mttr.ms,
        mttrHours: mttr.hours,
      }
    }),
  }
}

function mdCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim() || '—'
}

function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '—'
  if (ms < 1000) return `${Math.round(ms)} ms`
  if (ms < 60000) return `${round(ms / 1000, 1)} s`
  return `${round(ms / 3600000)} h`
}

function reportOne(incident, generatedAt) {
  const lines = [`# ${incident.id}: ${incident.title}`, '']
  if (generatedAt) lines.push(`Generated: ${generatedAt}`, '')

  const duration = durationOf(incident)
  lines.push('| Field | Value |', '| --- | --- |')
  lines.push(`| Severity | ${mdCell(incident.severity)} |`)
  lines.push(`| Status | ${mdCell(incident.status)} |`)
  lines.push(`| Started | ${mdCell(incident.startedAt)} |`)
  lines.push(`| Detected | ${mdCell(incident.detectedAt)} |`)
  lines.push(`| Resolved | ${mdCell(incident.resolvedAt)} |`)
  if (duration !== null) lines.push(`| Time to resolve | ${formatDuration(duration)} |`)
  lines.push('')

  lines.push('## Timeline', '')
  if (incident.timeline.length === 0) {
    lines.push('_No timeline entries._', '')
  } else {
    lines.push('| Time | Event |', '| --- | --- |')
    for (const entry of incident.timeline) {
      lines.push(`| ${mdCell(entry.ts)} | ${mdCell(entry.text)} |`)
    }
    lines.push('')
  }

  lines.push('## Root cause', '')
  lines.push(incident.rootCause || '_Not recorded._', '')

  lines.push('## Actions', '')
  if (incident.actions.length === 0) {
    lines.push('_No actions recorded._', '')
  } else {
    for (const action of incident.actions) lines.push(`- ${action}`)
    lines.push('')
  }

  return `${lines.join('\n')}\n`
}

function reportAll(incidents, summary, generatedAt) {
  const lines = ['# Incident report', '']
  if (generatedAt) lines.push(`Generated: ${generatedAt}`, '')

  lines.push('## Summary', '')
  lines.push(`- Total: ${summary.total}`)
  lines.push(`- Open: ${summary.open}`)
  lines.push(`- Resolved: ${summary.resolved}`)
  lines.push(
    summary.measured > 0
      ? `- MTTR: ${formatDuration(summary.mttrMs)} across ${summary.measured} resolved incident(s)`
      : '- MTTR: n/a (no resolved incident with valid timestamps)',
  )
  lines.push('')

  lines.push('## By severity', '')
  lines.push('| Severity | Incidents | Resolved | MTTR |')
  lines.push('| --- | --- | --- | --- |')
  for (const row of summary.mttrBySeverity) {
    const mttr = row.measured > 0 ? formatDuration(row.mttrMs) : 'n/a'
    lines.push(`| ${mdCell(row.severity)} | ${row.incidents} | ${row.resolved} | ${mttr} |`)
  }
  lines.push('')

  lines.push('## Incidents', '')
  if (incidents.length === 0) {
    lines.push('_No incidents recorded._', '')
  } else {
    lines.push('| ID | Severity | Status | Started | Resolved | Title |')
    lines.push('| --- | --- | --- | --- | --- | --- |')
    for (const incident of incidents) {
      lines.push(`| ${mdCell(incident.id)} | ${mdCell(incident.severity)} | ${mdCell(incident.status)} | ${mdCell(incident.startedAt)} | ${mdCell(incident.resolvedAt)} | ${mdCell(incident.title)} |`)
    }
    lines.push('')
  }

  const open = incidents.filter((incident) => incident.status !== 'resolved')
  lines.push('## Open incidents', '')
  if (open.length === 0) {
    lines.push('_No open incidents._', '')
  } else {
    for (const incident of open) {
      lines.push(`### ${incident.id}: ${incident.title}`, '')
      lines.push(`- Severity: ${incident.severity}`)
      lines.push(`- Status: ${incident.status}`)
      lines.push(`- Started: ${incident.startedAt || '—'}`)
      const latest = incident.timeline[incident.timeline.length - 1]
      lines.push(`- Last update: ${latest ? `${latest.text} (${latest.ts || '—'})` : '—'}`)
      if (incident.rootCause) lines.push(`- Root cause: ${incident.rootCause}`)
      lines.push('')
    }
  }

  return `${lines.join('\n')}\n`
}

/**
 * Render Markdown for one incident (`options.id`) or for the whole state.
 */
export function reportIncident(stateInput, options = {}) {
  const incidents = normalizeState(stateInput).incidents
  const generatedAt = text(options.now)
  const id = text(options.id)

  if (id) {
    const incident = incidents.find((entry) => entry.id === id)
    if (!incident) return `# Incident report\n\n_Incident not found: ${id}._\n`
    return reportOne(incident, generatedAt)
  }

  return reportAll(incidents, summarizeIncidents({ incidents }), generatedAt)
}

/**
 * Order incidents for display: unresolved first, then severity, then id.
 */
export function sortIncidents(stateInput) {
  const severityRank = { critical: 0, high: 1, medium: 2, low: 3 }
  return normalizeState(stateInput).incidents
    .slice()
    .sort((a, b) => (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9)
      || (severityRank[a.severity] ?? 9) - (severityRank[b.severity] ?? 9)
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}
