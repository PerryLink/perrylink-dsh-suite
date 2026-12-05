/**
 * Pure clinical-trial document pre-check: GCP/CTMS document presence,
 * consent/profile checks, date logic, and adverse-event log sanity.
 * No DSH imports and no filesystem access.
 *
 * A trial document set is
 * `{ protocol, icf, aeLog, consent, monitoring, deviation }`; each value may be
 * a boolean, a path/summary string, or an object with metadata.
 */

export const DOCUMENT_KEYS = ['protocol', 'icf', 'aeLog', 'consent', 'monitoring', 'deviation']

export const PRECHECK_DISCLAIMER =
  'Document checklist pre-check only; this is not a GCP compliance conclusion.'

const DOCUMENTS = [
  { key: 'protocol', label: 'Protocol', severity: 'critical' },
  { key: 'icf', label: 'Informed consent form', severity: 'critical' },
  { key: 'consent', label: 'Signed consent records', severity: 'high' },
  { key: 'aeLog', label: 'Adverse event log', severity: 'high' },
  { key: 'monitoring', label: 'Monitoring plan / visit log', severity: 'medium' },
  { key: 'deviation', label: 'Protocol deviation log', severity: 'medium' },
]

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info']
const DATE_KEYS = ['date', 'signedAt', 'approvedAt', 'versionDate', 'startedAt', 'endedAt', 'lastVisitAt', 'nextVisitAt']
const PAST_DATE_KEYS = ['date', 'signedAt', 'approvedAt', 'versionDate', 'startedAt', 'lastVisitAt']
const MAX_AE_FINDINGS = 50

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function toMs(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime()
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const raw = text(value)
  if (!raw) return null
  const parsed = Date.parse(raw)
  return Number.isFinite(parsed) ? parsed : null
}

function looksLikePath(value) {
  return /[/\\]/.test(value) || /\.(pdf|docx?|xlsx?|csv|txt|md|json|zip)$/i.test(value)
}

function splitTrial(input) {
  const trial = isObject(input) ? input : {}
  const docs = isObject(trial.docs) ? trial.docs : trial
  return { trial, docs }
}

function trialIdOf(trial) {
  return text(trial.trialId) || text(trial.id) || text(trial.studyId)
}

/**
 * Describe one document value. Returns `{ present, kind }`, where kind is
 * missing, empty, flag, path, summary, list, or object.
 */
export function describeDocument(value) {
  if (value === true) return { present: true, kind: 'flag' }
  if (value === false || value === null || value === undefined) return { present: false, kind: 'missing' }
  if (typeof value === 'string') {
    const raw = value.trim()
    if (!raw) return { present: false, kind: 'empty' }
    return { present: true, kind: looksLikePath(raw) ? 'path' : 'summary' }
  }
  if (Array.isArray(value)) {
    return value.length > 0 ? { present: true, kind: 'list' } : { present: false, kind: 'empty' }
  }
  if (isObject(value)) {
    if (value.present === false) return { present: false, kind: 'missing' }
    if (value.present === true) return { present: true, kind: 'object' }
    const meaningful = [
      'path', 'summary', 'date', 'signedAt', 'approvedAt', 'versionDate', 'version',
      'signed', 'approved', 'events', 'visits', 'items', 'lastVisitAt', 'nextVisitAt',
    ]
    if (text(value.path) || text(value.summary) || meaningful.some((key) => Object.hasOwn(value, key))) {
      return { present: true, kind: 'object' }
    }
    return { present: false, kind: 'empty' }
  }
  return { present: true, kind: 'other' }
}

function compareFindings(left, right) {
  const severity = SEVERITY_ORDER.indexOf(left.severity) - SEVERITY_ORDER.indexOf(right.severity)
  if (severity !== 0) return severity
  const document = String(left.document ?? '').localeCompare(String(right.document ?? ''))
  if (document !== 0) return document
  return String(left.kind).localeCompare(String(right.kind))
}

function checkDates(document, value, asOfMs, push) {
  if (!isObject(value)) return
  const dated = {}
  for (const field of DATE_KEYS) {
    const raw = value[field]
    if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) continue
    const ms = toMs(raw)
    if (ms === null) {
      push('invalid-date', 'medium', `${field} is not a valid date.`, { document, field, value: text(raw) })
      continue
    }
    dated[field] = ms
    if (PAST_DATE_KEYS.includes(field) && ms > asOfMs) {
      push('future-date', 'medium', `${field} is in the future (${text(raw)}).`, { document, field, value: text(raw) })
    }
  }

  if (dated.versionDate !== undefined && dated.approvedAt !== undefined && dated.versionDate > dated.approvedAt) {
    push('date-order', 'medium', 'Document version date is later than its approval date.', { document, field: 'versionDate' })
  }
  if (dated.startedAt !== undefined && dated.endedAt !== undefined && dated.startedAt > dated.endedAt) {
    push('date-order', 'medium', 'Start date is later than the end date.', { document, field: 'startedAt' })
  }
  if (dated.lastVisitAt !== undefined && dated.nextVisitAt !== undefined && dated.lastVisitAt > dated.nextVisitAt) {
    push('date-order', 'medium', 'Last monitoring visit is later than the next visit.', { document, field: 'lastVisitAt' })
  }
  if (document === 'monitoring' && dated.nextVisitAt !== undefined && dated.nextVisitAt < asOfMs) {
    push('visit-overdue', 'low', 'Next monitoring visit date has passed.', { document, field: 'nextVisitAt' })
  }
}

function checkConsent(value, push) {
  if (!isObject(value)) return
  if (value.signed === false) {
    push('consent-not-signed', 'high', 'Consent record is explicitly marked as not signed.', { document: 'consent' })
  }
  if (value.signed === true && !text(value.signedAt) && !text(value.date)) {
    push('missing-item', 'medium', 'Signed consent has no signing date.', { document: 'consent', field: 'signedAt' })
  }
}

function checkApproval(document, value, push) {
  if (!isObject(value)) return
  if (value.approved === false) {
    push(`${document}-not-approved`, 'high', `${document} is explicitly marked as not approved.`, { document })
  }
}

function checkAeEvents(value, asOfMs, push) {
  if (!isObject(value) || !Array.isArray(value.events)) return
  let emitted = 0
  const emit = (...args) => {
    if (emitted >= MAX_AE_FINDINGS) return
    emitted += 1
    push(...args)
  }
  value.events.forEach((event, index) => {
    if (!isObject(event)) return
    const extra = { document: 'aeLog', eventIndex: index + 1 }
    const term = text(event.term) || text(event.event) || text(event.description)
    if (!term) {
      emit('ae-event-incomplete', 'high', 'Adverse event has no term or description.', { ...extra, field: 'term' })
    }
    const eventDateRaw = text(event.date) || text(event.occurredAt)
    const eventMs = toMs(eventDateRaw)
    if (!eventDateRaw) {
      emit('ae-event-incomplete', 'medium', 'Adverse event has no date.', { ...extra, field: 'date' })
    } else if (eventMs === null) {
      emit('invalid-date', 'medium', 'Adverse event date is not valid.', { ...extra, field: 'date' })
    } else if (eventMs > asOfMs) {
      emit('future-date', 'medium', 'Adverse event date is in the future.', { ...extra, field: 'date' })
    }

    const serious = event.serious === true || event.sae === true
      || ['serious', 'sae'].includes(text(event.severity).toLowerCase())
    const reportedMs = toMs(event.reportedAt)
    if (serious && !text(event.reportedAt)) {
      emit('missing-item', 'high', 'Serious adverse event has no reporting date.', { ...extra, field: 'reportedAt' })
    } else if (text(event.reportedAt) && reportedMs === null) {
      emit('invalid-date', 'medium', 'Adverse event reporting date is not valid.', { ...extra, field: 'reportedAt' })
    } else if (reportedMs !== null && eventMs !== null && reportedMs < eventMs) {
      emit('date-order', 'medium', 'Adverse event was reported before it occurred.', { ...extra, field: 'reportedAt' })
    } else if (reportedMs !== null && reportedMs > asOfMs) {
      emit('future-date', 'medium', 'Adverse event reporting date is in the future.', { ...extra, field: 'reportedAt' })
    }
  })
}

function checkDeviation(value, push) {
  if (!isObject(value)) return
  let open = Number.isFinite(Number(value.open)) ? Number(value.open) : 0
  if (!open && Array.isArray(value.items)) {
    open = value.items.filter((item) => isObject(item)
      && text(item.status).toLowerCase() !== 'closed').length
  }
  if (open > 0) {
    push('open-deviations', 'medium', `${open} protocol deviation(s) are not closed.`, {
      document: 'deviation',
      open,
    })
  }
}

/**
 * Run the document checklist and date checks. `options.asOf` is an ISO date
 * used as "today"; when omitted or invalid the current time is used.
 */
export function checkTrial(input, options = {}) {
  const opts = isObject(options) ? options : {}
  const { trial, docs } = splitTrial(input)
  const trialId = trialIdOf(trial)
  const asOfMs = toMs(opts.asOf) ?? Date.now()
  const findings = []
  const documents = []

  for (const definition of DOCUMENTS) {
    const value = docs[definition.key]
    const state = describeDocument(value)
    documents.push({
      key: definition.key,
      label: definition.label,
      present: state.present,
      kind: state.kind,
    })
    const push = (kind, severity, message, extra = {}) => {
      findings.push({ document: definition.key, kind, severity, message, ...extra })
    }

    if (!state.present) {
      push('missing-document', definition.severity, `Missing ${definition.label}.`)
      continue
    }
    if (state.kind === 'path' || (state.kind === 'object' && text(value.path) && !text(value.summary))) {
      push('unverified-document', 'info', `${definition.label} is recorded as a path only; presence was not verified.`, {
        path: state.kind === 'path' ? text(value) : text(value.path),
      })
    }

    checkDates(definition.key, value, asOfMs, push)
    if (definition.key === 'consent') checkConsent(value, push)
    if (definition.key === 'protocol') checkApproval('protocol', value, push)
    if (definition.key === 'icf') checkApproval('icf', value, push)
    if (definition.key === 'aeLog') checkAeEvents(value, asOfMs, push)
    if (definition.key === 'deviation') checkDeviation(value, push)
  }

  const icfMs = isObject(docs.icf)
    ? toMs(docs.icf.versionDate) ?? toMs(docs.icf.approvedAt) ?? toMs(docs.icf.date)
    : null
  const consentMs = isObject(docs.consent)
    ? toMs(docs.consent.signedAt) ?? toMs(docs.consent.date)
    : null
  if (icfMs !== null && consentMs !== null && consentMs < icfMs) {
    findings.push({
      document: 'consent',
      kind: 'date-order',
      severity: 'high',
      message: 'Consent was signed before the informed consent form version date.',
      field: 'signedAt',
    })
  }

  findings.sort(compareFindings)
  const summary = {
    trialId,
    documents: documents.length,
    present: documents.filter((document) => document.present).length,
    missing: documents.filter((document) => !document.present).length,
    findings: findings.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    blocking: 0,
  }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  summary.blocking = summary.critical + summary.high
  const completeness = Math.round((summary.present / summary.documents) * 100)
  const missingDocs = documents.filter((document) => !document.present)
    .map((document) => ({ key: document.key, label: document.label }))

  return {
    trialId,
    asOf: new Date(asOfMs).toISOString(),
    summary: {
      ...summary,
      completeness,
      precheckClear: summary.blocking === 0,
    },
    findings,
    documents,
    missingDocs,
    disclaimer: PRECHECK_DISCLAIMER,
  }
}

/**
 * Compact completeness summary, including missing documents and severity
 * counts. It is derived from `checkTrial`, so the same disclaimer applies.
 */
export function summarizeTrial(input, options = {}) {
  const result = checkTrial(input, options)
  return {
    trialId: result.trialId,
    total: result.documents.length,
    present: result.summary.present,
    missing: result.summary.missing,
    completeness: result.summary.completeness,
    missingDocs: result.missingDocs,
    findings: {
      total: result.summary.findings,
      critical: result.summary.critical,
      high: result.summary.high,
      medium: result.summary.medium,
      low: result.summary.low,
      info: result.summary.info,
      blocking: result.summary.blocking,
    },
    precheckClear: result.summary.precheckClear,
    disclaimer: result.disclaimer,
  }
}
