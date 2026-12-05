/**
 * Pure audit-workpaper logic: normalization, completeness and cross-reference
 * checks, sample coverage, and Markdown/CSV export. No DSH imports and no
 * filesystem access, so `node --test` runs without an installed Harness.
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

function str(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (value === null || value === undefined) return fallback
  return String(value).trim()
}

function toAmount(value) {
  if (value === null || value === undefined || value === '') return null
  const amount = Number(value)
  return Number.isFinite(amount) ? amount : null
}

function toBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'yes'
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

function normalizeIds(value) {
  const list = Array.isArray(value)
    ? value
    : value === undefined || value === null || value === ''
      ? []
      : [value]
  const ids = []
  for (const item of list) {
    if (typeof item === 'string') {
      const id = item.trim()
      if (id) ids.push(id)
    } else if (isObject(item)) {
      const id = str(item.id ?? item.evidenceId ?? item.ref)
      if (id) ids.push(id)
    }
  }
  return [...new Set(ids)]
}

function normalizeAccounts(value) {
  if (!Array.isArray(value)) return []
  return value.filter(isObject).map((item) => ({
    code: str(item.code ?? item.account ?? item.accountCode ?? item.id),
    name: str(item.name ?? item.title),
    amount: toAmount(item.amount ?? item.balance ?? item.value),
    material: toBool(item.material),
  }))
}

function normalizeSamples(value) {
  if (!Array.isArray(value)) return []
  return value.filter(isObject).map((item, index) => ({
    id: str(item.id ?? item.sampleId) || `S-${index + 1}`,
    account: str(item.account ?? item.accountCode ?? item.code),
    amount: toAmount(item.amount ?? item.value),
    evidenceIds: normalizeIds(item.evidenceIds ?? item.evidenceId ?? item.evidence),
    note: str(item.note ?? item.description),
  }))
}

function normalizeEvidence(value) {
  if (!Array.isArray(value)) return []
  return value.filter(isObject).map((item, index) => ({
    id: str(item.id ?? item.evidenceId) || `E-${index + 1}`,
    type: str(item.type ?? item.kind) || 'file',
    ref: str(item.ref ?? item.path ?? item.url ?? item.source),
    date: str(item.date),
  }))
}

function normalizeConclusions(value) {
  if (typeof value === 'string') {
    const text = value.trim()
    return text ? [{ account: '', text }] : []
  }
  if (!Array.isArray(value)) return []
  const conclusions = []
  for (const item of value) {
    if (typeof item === 'string') {
      const text = item.trim()
      if (text) conclusions.push({ account: '', text })
      continue
    }
    if (!isObject(item)) continue
    const text = str(item.text ?? item.conclusion ?? item.body ?? item.note)
    if (!text) continue
    conclusions.push({ account: str(item.account ?? item.code), text })
  }
  return conclusions
}

function normalizeWorkpaper(input) {
  const workpaper = isObject(input) ? input : {}
  return {
    id: str(workpaper.id),
    period: str(workpaper.period),
    accounts: normalizeAccounts(workpaper.accounts),
    samples: normalizeSamples(workpaper.samples),
    evidence: normalizeEvidence(workpaper.evidence),
    conclusions: normalizeConclusions(workpaper.conclusions),
    materiality: toAmount(workpaper.materiality),
    createdAt: isoOrNull(workpaper.createdAt),
  }
}

/** Build a normalized workpaper, generating an id and creation time when absent. */
export function createWorkpaper(input, now = new Date()) {
  const workpaper = normalizeWorkpaper(input)
  const createdAt = workpaper.createdAt ?? isoOrNull(now) ?? new Date().toISOString()
  return {
    id: workpaper.id || `wp-${hash32(`${workpaper.period}|${createdAt}`)}`,
    period: workpaper.period,
    accounts: workpaper.accounts,
    samples: workpaper.samples,
    evidence: workpaper.evidence,
    conclusions: workpaper.conclusions,
    materiality: workpaper.materiality,
    createdAt,
  }
}

/**
 * Check completeness, cross-references, and sample coverage.
 *
 * - Completeness: id, period, accounts, and at least one sample are errors;
 *   evidence and conclusions are warnings.
 * - Cross-index: sample accounts and evidence ids must exist; account, sample,
 *   and evidence ids must be unique.
 * - Coverage: every audited account (material flag, else materiality threshold,
 *   else all accounts) needs at least one sample.
 */
export function checkWorkpaper(input) {
  const workpaper = normalizeWorkpaper(input)
  const issues = []
  const add = (severity, code, message, ref) => {
    issues.push(ref === undefined ? { severity, code, message } : { severity, code, message, ref })
  }

  if (!workpaper.id) add('error', 'missing-id', 'Workpaper id is required')
  if (!workpaper.period) add('error', 'missing-period', 'Audit period is required')
  if (workpaper.accounts.length === 0) add('error', 'no-accounts', 'No accounts are defined')
  if (workpaper.samples.length === 0) add('error', 'no-samples', 'No samples are recorded')
  if (workpaper.evidence.length === 0) add('warning', 'no-evidence', 'No evidence is recorded')
  if (workpaper.conclusions.length === 0) add('warning', 'no-conclusions', 'No conclusion is recorded')

  const accountCodes = new Set()
  for (const [index, account] of workpaper.accounts.entries()) {
    const ref = account.code || `accounts[${index}]`
    if (!account.code) add('error', 'account-missing-code', 'Account is missing a code', ref)
    else if (accountCodes.has(account.code)) add('error', 'duplicate-account', `Duplicate account code: ${account.code}`, ref)
    else accountCodes.add(account.code)
    if (!account.name) add('warning', 'account-missing-name', `Account ${ref} is missing a name`, ref)
    if (account.amount === null) add('warning', 'account-missing-amount', `Account ${ref} is missing an amount`, ref)
  }

  const evidenceIds = new Set()
  for (const item of workpaper.evidence) {
    if (evidenceIds.has(item.id)) add('error', 'duplicate-evidence', `Duplicate evidence id: ${item.id}`, item.id)
    else evidenceIds.add(item.id)
    if (!item.ref) add('error', 'evidence-missing-ref', `Evidence ${item.id} is missing a reference`, item.id)
  }

  const sampleIds = new Set()
  const sampleCounts = new Map()
  for (const sample of workpaper.samples) {
    if (sampleIds.has(sample.id)) add('error', 'duplicate-sample', `Duplicate sample id: ${sample.id}`, sample.id)
    else sampleIds.add(sample.id)
    if (!sample.account) {
      add('error', 'sample-missing-account', `Sample ${sample.id} is missing an account`, sample.id)
    } else if (!accountCodes.has(sample.account)) {
      add('error', 'sample-unknown-account', `Sample ${sample.id} references unknown account ${sample.account}`, sample.id)
    } else {
      sampleCounts.set(sample.account, (sampleCounts.get(sample.account) ?? 0) + 1)
    }
    if (sample.evidenceIds.length === 0) {
      add('warning', 'sample-no-evidence', `Sample ${sample.id} has no evidence`, sample.id)
    }
    for (const evidenceId of sample.evidenceIds) {
      if (!evidenceIds.has(evidenceId)) {
        add('error', 'sample-unknown-evidence', `Sample ${sample.id} references unknown evidence ${evidenceId}`, sample.id)
      }
    }
  }

  let auditedAccounts = workpaper.accounts.filter((account) => account.material)
  if (auditedAccounts.length === 0 && workpaper.materiality !== null) {
    auditedAccounts = workpaper.accounts.filter((account) => account.amount !== null && Math.abs(account.amount) >= workpaper.materiality)
  }
  if (auditedAccounts.length === 0) auditedAccounts = workpaper.accounts

  if (workpaper.samples.length > 0) {
    for (const account of auditedAccounts) {
      if (!account.code) continue
      if ((sampleCounts.get(account.code) ?? 0) === 0) {
        add('warning', 'uncovered-account', `No sample covers audited account ${account.code}`, account.code)
      }
    }
  }

  const coveredAccounts = workpaper.accounts.filter((account) => account.code && (sampleCounts.get(account.code) ?? 0) > 0)
  const errors = issues.filter((issue) => issue.severity === 'error').length
  const warnings = issues.filter((issue) => issue.severity === 'warning').length
  return {
    ok: errors === 0,
    issues,
    summary: {
      errors,
      warnings,
      accounts: workpaper.accounts.length,
      samples: workpaper.samples.length,
      evidence: workpaper.evidence.length,
      conclusions: workpaper.conclusions.length,
      auditedAccounts: auditedAccounts.length,
      coveredAccounts: coveredAccounts.length,
      coverageRatio: workpaper.accounts.length === 0
        ? 0
        : Math.round((coveredAccounts.length / workpaper.accounts.length) * 1000) / 1000,
    },
  }
}

function formatAmount(value) {
  return value === null || value === undefined ? '' : Number(value).toFixed(2)
}

function mdCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

function sampleCountsOf(workpaper) {
  const counts = new Map()
  for (const sample of workpaper.samples) {
    if (!sample.account) continue
    counts.set(sample.account, (counts.get(sample.account) ?? 0) + 1)
  }
  return counts
}

function workpaperMarkdown(workpaper) {
  const counts = sampleCountsOf(workpaper)
  const lines = [`# Audit workpaper ${workpaper.id || '(unidentified)'}`, '']
  lines.push(`- **Period:** ${workpaper.period || '(not set)'}`)
  if (workpaper.materiality !== null) lines.push(`- **Materiality:** ${formatAmount(workpaper.materiality)}`)
  if (workpaper.createdAt) lines.push(`- **Created:** ${workpaper.createdAt}`)
  lines.push(
    `- **Accounts:** ${workpaper.accounts.length}`,
    `- **Samples:** ${workpaper.samples.length}`,
    `- **Evidence:** ${workpaper.evidence.length}`,
    '',
    '## Accounts',
    '',
  )
  if (workpaper.accounts.length === 0) {
    lines.push('_No accounts._')
  } else {
    lines.push('| Code | Name | Amount | Material | Samples |', '| --- | --- | --- | --- | --- |')
    for (const account of workpaper.accounts) {
      lines.push(`| ${mdCell(account.code)} | ${mdCell(account.name)} | ${formatAmount(account.amount)} | ${account.material ? 'yes' : 'no'} | ${counts.get(account.code) ?? 0} |`)
    }
  }
  lines.push('', '## Samples', '')
  if (workpaper.samples.length === 0) {
    lines.push('_No samples._')
  } else {
    lines.push('| ID | Account | Amount | Evidence | Note |', '| --- | --- | --- | --- | --- |')
    for (const sample of workpaper.samples) {
      lines.push(`| ${mdCell(sample.id)} | ${mdCell(sample.account)} | ${formatAmount(sample.amount)} | ${mdCell(sample.evidenceIds.join(', '))} | ${mdCell(sample.note)} |`)
    }
  }
  lines.push('', '## Evidence', '')
  if (workpaper.evidence.length === 0) {
    lines.push('_No evidence._')
  } else {
    lines.push('| ID | Type | Reference | Date |', '| --- | --- | --- | --- |')
    for (const item of workpaper.evidence) {
      lines.push(`| ${mdCell(item.id)} | ${mdCell(item.type)} | ${mdCell(item.ref)} | ${mdCell(item.date)} |`)
    }
  }
  lines.push('', '## Conclusions', '')
  if (workpaper.conclusions.length === 0) {
    lines.push('_No conclusions._')
  } else {
    for (const conclusion of workpaper.conclusions) {
      lines.push(conclusion.account ? `- **${conclusion.account}:** ${conclusion.text}` : `- ${conclusion.text}`)
    }
  }
  return `${lines.join('\n')}\n`
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function workpaperCsv(workpaper) {
  const counts = sampleCountsOf(workpaper)
  const rows = [['code', 'name', 'amount', 'material', 'samples', 'covered']]
  for (const account of workpaper.accounts) {
    const count = counts.get(account.code) ?? 0
    rows.push([
      account.code,
      account.name,
      formatAmount(account.amount),
      account.material ? 'true' : 'false',
      String(count),
      count > 0 ? 'true' : 'false',
    ])
  }
  return `${rows.map((row) => row.map(csvCell).join(',')).join('\n')}\n`
}

/**
 * Export a workpaper. `markdown` renders every section; `csv` exports the
 * account coverage table. Unknown formats fall back to Markdown.
 */
export function exportWorkpaper(input, format = 'markdown') {
  const workpaper = normalizeWorkpaper(input)
  return String(format).toLowerCase() === 'csv'
    ? workpaperCsv(workpaper)
    : workpaperMarkdown(workpaper)
}
