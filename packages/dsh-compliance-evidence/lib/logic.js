/**
 * Pure compliance-evidence logic. No DSH imports, so `node --test` can run
 * this without an installed Harness.
 *
 * Evidence records are loosely shaped audit events. A record maps to a
 * control when its `type`, `action`, or `evidenceType` matches one of the
 * control's `evidenceTypes`.
 */

import crypto from 'node:crypto'

const DEFAULT_CONTROLS = [
  {
    id: 'SOC2-CC6.1',
    framework: 'SOC2',
    title: 'Logical access and least privilege',
    evidenceTypes: ['access_review', 'login_event', 'permission_change'],
  },
  {
    id: 'SOC2-CC7.2',
    framework: 'SOC2',
    title: 'Security monitoring and incident response',
    evidenceTypes: ['monitoring_event', 'alert', 'incident'],
  },
  {
    id: 'SOC2-CC8.1',
    framework: 'SOC2',
    title: 'Change management',
    evidenceTypes: ['change_request', 'code_review', 'deployment'],
  },
  {
    id: 'ISO27001-A.5.15',
    framework: 'ISO27001',
    title: 'Access control',
    evidenceTypes: ['access_review', 'permission_change', 'mfa_event'],
  },
  {
    id: 'ISO27001-A.8.8',
    framework: 'ISO27001',
    title: 'Technical vulnerability management',
    evidenceTypes: ['vulnerability_scan', 'patch', 'security_alert'],
  },
  {
    id: 'ISO27001-A.8.15',
    framework: 'ISO27001',
    title: 'Logging',
    evidenceTypes: ['audit_log', 'log_retention', 'monitoring_event'],
  },
  {
    id: 'MLPS-8.1.4.1',
    framework: 'MLPS',
    title: 'Identity authentication (等保 2.0)',
    evidenceTypes: ['login_event', 'mfa_event', 'access_review'],
  },
  {
    id: 'MLPS-8.1.4.3',
    framework: 'MLPS',
    title: 'Security audit (等保 2.0)',
    evidenceTypes: ['audit_log', 'incident', 'log_retention'],
  },
]

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

/** SHA-256 of a string, or of the JSON projection of a value. */
export function sha256(value) {
  let body
  if (typeof value === 'string') body = value
  else {
    try {
      body = JSON.stringify(value) ?? ''
    } catch {
      body = String(value)
    }
  }
  return crypto.createHash('sha256').update(body).digest('hex')
}

/**
 * Eight starter controls: three SOC 2, three ISO 27001, two MLPS (等保 2.0).
 * Each call returns fresh objects so callers may edit them safely.
 */
export function defaultControls() {
  return DEFAULT_CONTROLS.map((control) => ({
    ...control,
    evidenceTypes: [...control.evidenceTypes],
  }))
}

/**
 * Normalize a control array, `{ controls: [] }`, or nothing (defaults).
 * Controls without evidence types are kept but can never be fully covered.
 */
export function normalizeControls(input) {
  const source = Array.isArray(input)
    ? input
    : Array.isArray(input?.controls)
      ? input.controls
      : null
  if (!source) return defaultControls()

  const seen = new Set()
  const controls = []
  source.forEach((raw, index) => {
    if (!isPlainObject(raw)) return
    const fallbackId = `C-${index + 1}`
    const id = text(raw.id) || fallbackId
    if (seen.has(id)) return
    seen.add(id)
    const evidenceTypes = (Array.isArray(raw.evidenceTypes) ? raw.evidenceTypes : [])
      .map((value) => text(value))
      .filter(Boolean)
    controls.push({
      id,
      framework: text(raw.framework) || 'CUSTOM',
      title: text(raw.title) || id,
      evidenceTypes: [...new Set(evidenceTypes)],
    })
  })
  return controls
}

/** Normalize an evidence type so `Access Review`, `access.review`, and
 * `access_review` all match. */
export function normalizeToken(value) {
  return text(value)
    .toLowerCase()
    .replace(/[\s./\\-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
}

function recordTokens(record) {
  const tokens = new Set()
  for (const key of ['evidenceType', 'type', 'action', 'category']) {
    const token = normalizeToken(record[key])
    if (token) tokens.add(token)
  }
  if (Array.isArray(record.types)) {
    for (const value of record.types) {
      const token = normalizeToken(value)
      if (token) tokens.add(token)
    }
  }
  return tokens
}

function field(record, ...keys) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

/**
 * Map records to controls. Returns one evidence item per matching
 * control/evidence-type pair, plus a digest of the whole item list.
 * Malformed records are skipped and counted.
 */
export function collectEvidence(records, controlsInput) {
  const controls = normalizeControls(controlsInput)
  const list = Array.isArray(records) ? records : []
  const valid = []
  let malformed = 0

  list.forEach((record, index) => {
    if (!isPlainObject(record) || record.malformed === true) {
      malformed += 1
      return
    }
    const tokens = recordTokens(record)
    if (tokens.size === 0) return
    valid.push({ record, index, tokens, digest: sha256(record) })
  })

  const items = []
  for (const control of controls) {
    for (const evidenceType of control.evidenceTypes) {
      const token = normalizeToken(evidenceType)
      if (!token) continue
      for (const entry of valid) {
        if (!entry.tokens.has(token)) continue
        const record = entry.record
        items.push({
          id: `${control.id}#${entry.index}#${token}`,
          controlId: control.id,
          framework: control.framework,
          title: control.title,
          evidenceType,
          recordType: field(record, 'type'),
          action: field(record, 'action'),
          ts: field(record, 'ts', 'timestamp', 'time'),
          actor: field(record, 'actor', 'user', 'subject', 'principal'),
          outcome: field(record, 'outcome', 'status', 'result'),
          source: field(record, 'source', 'sourceFile', 'file'),
          sha256: entry.digest,
        })
      }
    }
  }

  return {
    items,
    sha256: sha256(JSON.stringify(items)),
    recordCount: valid.length,
    controlCount: controls.length,
    malformed,
  }
}

/**
 * Compare an evidence pack (or item array) with controls. A control is
 * covered only when every declared evidence type has at least one item.
 * Incomplete controls are returned with their missing evidence types.
 */
export function gaps(evidence, controlsInput) {
  const items = Array.isArray(evidence)
    ? evidence
    : Array.isArray(evidence?.items)
      ? evidence.items
      : []
  const controls = normalizeControls(controlsInput ?? evidence?.controls)
  const coverage = new Map()

  for (const item of items) {
    if (!isPlainObject(item)) continue
    const controlId = text(item.controlId)
    const token = normalizeToken(item.evidenceType ?? item.type)
    if (!controlId || !token) continue
    if (!coverage.has(controlId)) coverage.set(controlId, new Set())
    coverage.get(controlId).add(token)
  }

  const gapItems = []
  let covered = 0

  for (const control of controls) {
    const matched = coverage.get(control.id) ?? new Set()
    const missingEvidence = []
    const coveredEvidence = []
    for (const evidenceType of control.evidenceTypes) {
      if (matched.has(normalizeToken(evidenceType))) coveredEvidence.push(evidenceType)
      else missingEvidence.push(evidenceType)
    }
    if (missingEvidence.length === 0 && matched.size > 0) {
      covered += 1
      continue
    }
    gapItems.push({
      id: control.id,
      framework: control.framework,
      title: control.title,
      status: matched.size === 0 ? 'missing' : 'partial',
      coveredEvidence,
      missingEvidence,
    })
  }

  return {
    total: controls.length,
    evidence: items.length,
    covered,
    incomplete: gapItems.length,
    gaps: gapItems,
  }
}

function mdCell(value) {
  return text(String(value ?? '')).replace(/\s+/g, ' ').replace(/\|/g, '\\|') || '—'
}

/**
 * Render an evidence pack (optionally with a `gaps` report) as Markdown.
 * Long item lists are truncated at 100 rows.
 */
export function toMarkdown(reportInput) {
  const report = Array.isArray(reportInput)
    ? { items: reportInput }
    : isPlainObject(reportInput)
      ? reportInput
      : {}
  const items = Array.isArray(report.items) ? report.items : []
  const controls = Array.isArray(report.controls) ? report.controls : []
  const controlCount = Number.isFinite(Number(report.controlCount))
    ? Number(report.controlCount)
    : controls.length
  const gapList = Array.isArray(report.gaps)
    ? report.gaps
    : Array.isArray(report.gaps?.gaps)
      ? report.gaps.gaps
      : null

  const lines = ['# Compliance evidence pack', '']
  if (report.generatedAt) lines.push(`Generated: ${text(report.generatedAt)}`, '')
  lines.push(
    `- Records: ${Number(report.recordCount ?? 0)}`,
    `- Evidence items: ${items.length}`,
    `- Controls: ${controlCount}`,
    `- Pack SHA-256: \`${text(report.sha256) || '—'}\``,
    '',
  )

  lines.push('## Evidence', '')
  if (items.length === 0) {
    lines.push('_No evidence items collected._', '')
  } else {
    lines.push('| Control | Framework | Evidence type | Record type | Action | Timestamp | Record SHA-256 |')
    lines.push('| --- | --- | --- | --- | --- | --- | --- |')
    for (const item of items.slice(0, 100)) {
      lines.push(`| ${mdCell(item.controlId)} | ${mdCell(item.framework)} | ${mdCell(item.evidenceType)} | ${mdCell(item.recordType)} | ${mdCell(item.action)} | ${mdCell(item.ts)} | ${mdCell(String(item.sha256 ?? '').slice(0, 16))} |`)
    }
    if (items.length > 100) lines.push('', `_${items.length - 100} more items omitted._`)
    lines.push('')
  }

  if (gapList !== null) {
    lines.push('## Gaps', '')
    if (gapList.length === 0) {
      lines.push('All controls have complete evidence.', '')
    } else {
      lines.push('| Control | Framework | Status | Missing evidence |')
      lines.push('| --- | --- | --- | --- |')
      for (const gap of gapList) {
        const missing = Array.isArray(gap.missingEvidence) && gap.missingEvidence.length > 0
          ? gap.missingEvidence.join(', ')
          : 'none'
        lines.push(`| ${mdCell(gap.id)} | ${mdCell(gap.framework)} | ${mdCell(gap.status)} | ${mdCell(missing)} |`)
      }
      lines.push('')
    }
  }

  return `${lines.join('\n')}\n`
}
