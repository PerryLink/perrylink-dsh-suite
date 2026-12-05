/**
 * Pure IP-portfolio logic: asset normalization, completeness/expiry checks,
 * and Markdown/CSV reports. No DSH imports and no filesystem access.
 *
 * A portfolio is `{ assets: [...] }`. An asset is
 * `{ id, type, title, owner, jurisdiction, filedAt, grantedAt, renewalAt, status }`
 * where `type` is patent, trademark, or copyright. Dates are ISO date strings.
 */

export const ASSET_TYPES = ['patent', 'trademark', 'copyright']
export const ASSET_STATUSES = ['draft', 'pending', 'active', 'expired', 'abandoned', 'renewed']

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'info']
const DAY_MS = 86_400_000
const DEFAULT_WINDOW_DAYS = 90

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function hash32(input) {
  let hash = 0x811c9dc5
  const value = String(input)
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

function toMs(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime()
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const raw = text(value)
  if (!raw) return null
  const parsed = Date.parse(raw)
  return Number.isFinite(parsed) ? parsed : null
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

/** Normalize any portfolio-like value to `{ assets: [...] }` without mutating it. */
export function normalizePortfolio(input) {
  const assets = Array.isArray(input)
    ? input
    : isObject(input) && Array.isArray(input.assets)
      ? input.assets
      : []
  return { assets: assets.filter(isObject).map((asset) => ({ ...asset })) }
}

/**
 * Append one normalized asset. Returns a new array; the input is never mutated.
 * A blank title, unknown type, unknown status, or non-object rejects the entry.
 */
export function addAsset(portfolio, input) {
  const list = normalizePortfolio(portfolio).assets
  if (!isObject(input)) return list
  const type = text(input.type).toLowerCase()
  const title = text(input.title)
  if (!ASSET_TYPES.includes(type) || !title) return list

  const requestedStatus = text(input.status).toLowerCase()
  if (requestedStatus && !ASSET_STATUSES.includes(requestedStatus)) return list

  const owner = text(input.owner)
  const baseId = text(input.id) || `ip-${hash32(`${type}|${title}|${owner}`)}`
  let id = baseId
  let suffix = 2
  while (list.some((asset) => text(asset.id) === id)) {
    id = `${baseId}-${suffix}`
    suffix += 1
  }

  const asset = { id, type, title }
  if (owner) asset.owner = owner
  const optional = {
    jurisdiction: input.jurisdiction,
    filedAt: input.filedAt,
    grantedAt: input.grantedAt,
    renewalAt: input.renewalAt,
  }
  for (const [key, value] of Object.entries(optional)) {
    if (text(value)) asset[key] = text(value)
  }
  asset.status = requestedStatus || 'active'

  return [...list, asset]
}

function compareFindings(left, right) {
  const severity = SEVERITY_ORDER.indexOf(left.severity) - SEVERITY_ORDER.indexOf(right.severity)
  if (severity !== 0) return severity
  const asset = String(left.assetId).localeCompare(String(right.assetId))
  if (asset !== 0) return asset
  return String(left.kind).localeCompare(String(right.kind))
}

/**
 * Check completeness, date logic, expiry, and renewal windows.
 *
 * `options.asOf` is an ISO date used as "today" (defaults to now);
 * `options.windowDays` is the renewal window (defaults to 90, clamped 0–3650).
 */
export function checkPortfolio(portfolio, options = {}) {
  const opts = isObject(options) ? options : {}
  const { assets } = normalizePortfolio(portfolio)
  const windowDays = clamp(
    Number.isFinite(Number(opts.windowDays)) ? Number(opts.windowDays) : DEFAULT_WINDOW_DAYS,
    0,
    3650,
  )
  const asOfMs = toMs(opts.asOf) ?? Date.now()
  const findings = []

  assets.forEach((asset, index) => {
    const assetId = text(asset.id) || `asset-${index + 1}`
    const push = (kind, severity, message, extra = {}) => {
      findings.push({ assetId, kind, severity, message, ...extra })
    }

    if (!text(asset.id)) {
      push('missing-field', 'low', 'Missing asset id.', { field: 'id' })
    }

    const type = text(asset.type).toLowerCase()
    if (!type) {
      push('missing-field', 'high', 'Missing asset type.', { field: 'type' })
    } else if (!ASSET_TYPES.includes(type)) {
      push('invalid-type', 'high', `Unknown asset type "${text(asset.type)}".`, {
        field: 'type',
        value: text(asset.type),
      })
    }

    if (!text(asset.title)) {
      push('missing-field', 'high', 'Missing asset title.', { field: 'title' })
    }
    if (!text(asset.owner)) {
      push('missing-field', 'medium', 'Missing asset owner.', { field: 'owner' })
    }
    if (!text(asset.jurisdiction)) {
      push('missing-field', 'low', 'Missing jurisdiction.', { field: 'jurisdiction' })
    }
    if (!text(asset.filedAt)) {
      push('missing-field', type === 'copyright' ? 'low' : 'medium', 'Missing filing date.', { field: 'filedAt' })
    }

    const status = text(asset.status).toLowerCase() || 'active'
    if (text(asset.status) && !ASSET_STATUSES.includes(status)) {
      push('invalid-status', 'low', `Unknown status "${text(asset.status)}".`, {
        field: 'status',
        value: text(asset.status),
      })
    }

    const filedMs = toMs(asset.filedAt)
    const grantedMs = toMs(asset.grantedAt)
    const renewalMs = toMs(asset.renewalAt)
    const dateFields = [
      ['filedAt', asset.filedAt, filedMs],
      ['grantedAt', asset.grantedAt, grantedMs],
      ['renewalAt', asset.renewalAt, renewalMs],
    ]
    for (const [field, raw, ms] of dateFields) {
      if (text(raw) && ms === null) {
        push('invalid-date', 'medium', `Invalid date in ${field}.`, { field, value: text(raw) })
      }
    }

    if (filedMs !== null && grantedMs !== null && grantedMs < filedMs) {
      push('date-order', 'high', 'Grant date is earlier than the filing date.', {
        field: 'grantedAt',
        filedAt: text(asset.filedAt),
        grantedAt: text(asset.grantedAt),
      })
    }
    const renewalBaseMs = grantedMs ?? filedMs
    if (renewalMs !== null && renewalBaseMs !== null && renewalMs < renewalBaseMs) {
      push('date-order', 'medium', 'Renewal date is earlier than the grant/filing date.', {
        field: 'renewalAt',
        renewalAt: text(asset.renewalAt),
      })
    }

    if (renewalMs !== null) {
      const daysLeft = Math.ceil((renewalMs - asOfMs) / DAY_MS)
      if (daysLeft < 0 && status !== 'expired' && status !== 'abandoned') {
        push('expired', 'high', `Renewal date passed ${Math.abs(daysLeft)} day(s) ago.`, {
          field: 'renewalAt',
          renewalAt: text(asset.renewalAt),
          daysLeft,
        })
      } else if (daysLeft >= 0 && daysLeft <= windowDays
        && ['active', 'pending', 'renewed'].includes(status)) {
        push('renewal-due', 'medium', `Renewal is due within ${daysLeft} day(s).`, {
          field: 'renewalAt',
          renewalAt: text(asset.renewalAt),
          daysLeft,
        })
      }
      if (status === 'expired' && daysLeft >= 0) {
        push('status-mismatch', 'info', 'Status is expired but the renewal date is in the future.', {
          field: 'status',
          daysLeft,
        })
      }
    } else if (!text(asset.renewalAt)
      && (type === 'patent' || type === 'trademark')
      && ['active', 'renewed'].includes(status)) {
      push('missing-renewal', 'medium', 'Active patent or trademark has no renewal date.', {
        field: 'renewalAt',
      })
    }
  })

  findings.sort(compareFindings)
  const summary = {
    assets: assets.length,
    findings: findings.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    missingFields: 0,
    expired: 0,
    renewalDue: 0,
  }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
    if (finding.kind === 'missing-field') summary.missingFields += 1
    if (finding.kind === 'expired') summary.expired += 1
    if (finding.kind === 'renewal-due') summary.renewalDue += 1
  }

  return {
    asOf: new Date(asOfMs).toISOString(),
    windowDays,
    summary,
    findings,
  }
}

function mdCell(value) {
  return String(value ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|')
}

function csvCell(value) {
  const raw = String(value ?? '')
  return /[",\r\n]/.test(raw) ? `"${raw.replaceAll('"', '""')}"` : raw
}

function reportRows(portfolio, asOfMs) {
  return normalizePortfolio(portfolio).assets.map((asset) => {
    const renewalMs = toMs(asset.renewalAt)
    return {
      id: text(asset.id),
      type: text(asset.type).toLowerCase(),
      title: text(asset.title),
      owner: text(asset.owner),
      jurisdiction: text(asset.jurisdiction),
      filedAt: text(asset.filedAt),
      grantedAt: text(asset.grantedAt),
      renewalAt: text(asset.renewalAt),
      status: text(asset.status).toLowerCase() || 'active',
      daysToRenewal: renewalMs === null ? null : Math.ceil((renewalMs - asOfMs) / DAY_MS),
    }
  })
}

/**
 * Build a Markdown or CSV report. `options.format` is `markdown` (default) or
 * `csv`; `options.asOf` and `options.windowDays` are forwarded to the check.
 */
export function reportPortfolio(portfolio, options = {}) {
  const opts = isObject(options) ? options : {}
  const format = text(opts.format).toLowerCase() === 'csv' ? 'csv' : 'markdown'
  const check = checkPortfolio(portfolio, opts)
  const rows = reportRows(portfolio, Date.parse(check.asOf))
  const columns = [
    'id', 'type', 'title', 'owner', 'jurisdiction',
    'filedAt', 'grantedAt', 'renewalAt', 'status', 'daysToRenewal',
  ]

  let content
  if (format === 'csv') {
    const lines = [columns.join(',')]
    for (const row of rows) {
      lines.push(columns.map((column) => csvCell(row[column])).join(','))
    }
    content = `${lines.join('\n')}\n`
  } else {
    const lines = [
      '# IP portfolio',
      '',
      `As of ${check.asOf.slice(0, 10)} · ${check.summary.assets} asset(s) · ${check.summary.findings} finding(s).`,
      '',
      '| ID | Type | Title | Owner | Jurisdiction | Filed | Granted | Renewal | Status | Days to renewal |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ]
    for (const row of rows) {
      lines.push(`| ${[
        row.id, row.type, row.title, row.owner, row.jurisdiction,
        row.filedAt, row.grantedAt, row.renewalAt, row.status,
        row.daysToRenewal === null ? '' : row.daysToRenewal,
      ].map(mdCell).join(' | ')} |`)
    }
    if (rows.length === 0) lines.push('| _No assets._ |  |  |  |  |  |  |  |  |  |')
    lines.push('', '## Findings', '')
    if (check.findings.length === 0) {
      lines.push('_No findings._')
    } else {
      for (const finding of check.findings) {
        lines.push(`- **[${finding.severity.toUpperCase()}]** \`${finding.assetId}\` ${finding.kind}: ${finding.message}`)
      }
    }
    content = `${lines.join('\n')}\n`
  }

  return {
    format,
    rows: rows.length,
    content,
    summary: check.summary,
  }
}
