/**
 * Pure sensitive-data detection and redaction. No DSH imports, no file access,
 * no process.cwd(). Everything is driven by caller-supplied regex rules.
 */

export const SEVERITIES = Object.freeze(['critical', 'high', 'medium', 'low', 'unknown'])

const SEVERITY_RANK = Object.freeze({
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  unknown: 0,
})

export const DEFAULT_RULES = Object.freeze([
  {
    type: 'phone',
    severity: 'high',
    pattern: '\\b1[3-9]\\d{9}\\b',
    flags: 'g',
  },
  {
    type: 'email',
    severity: 'medium',
    pattern: '\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b',
    flags: 'g',
  },
  {
    type: 'id_card',
    severity: 'critical',
    pattern: '\\b[1-9]\\d{5}(?:18|19|20)\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]\\b',
    flags: 'g',
  },
  {
    type: 'api_key',
    severity: 'critical',
    pattern: '\\b(?:sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,})\\b',
    flags: 'g',
  },
  {
    type: 'bank_card',
    severity: 'high',
    pattern: '\\b\\d{16,19}\\b',
    flags: 'g',
  },
])

export function normalizeSeverity(value) {
  const text = String(value ?? '').trim().toLowerCase()
  return SEVERITIES.includes(text) ? text : 'medium'
}

function normalizeFlags(value) {
  const allowed = new Set(['g', 'i', 'm', 's', 'u'])
  const flags = new Set(String(value ?? 'g').split('').filter((flag) => allowed.has(flag)))
  flags.add('g')
  return [...flags].join('')
}

/**
 * Accepts `{ rules: [...] }` or a bare array and returns only valid rules.
 * Missing or empty input falls back to the built-in pack; a pattern that does
 * not compile is dropped instead of throwing.
 */
export function normalizeRules(input) {
  const source = Array.isArray(input) ? input : Array.isArray(input?.rules) ? input.rules : DEFAULT_RULES
  const rules = []
  source.forEach((rule, index) => {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return
    if (typeof rule.pattern !== 'string' || !rule.pattern.trim()) return
    const candidate = {
      type: String(rule.type ?? rule.id ?? `rule-${index + 1}`).trim() || `rule-${index + 1}`,
      severity: normalizeSeverity(rule.severity),
      pattern: rule.pattern,
      flags: normalizeFlags(rule.flags),
    }
    try {
      new RegExp(candidate.pattern, candidate.flags)
    } catch {
      return
    }
    rules.push(candidate)
  })
  return rules
}

/**
 * Returns `[{ type, severity, start, end, match }]` ordered by position.
 * Overlapping matches are resolved in rule order, so a specific rule (for
 * example id_card) wins over a generic rule (bank_card) on the same bytes.
 */
export function scanText(text, rules) {
  const source = String(text ?? '')
  const activeRules = normalizeRules(rules)
  const candidates = []

  activeRules.forEach((rule, ruleIndex) => {
    const regex = new RegExp(rule.pattern, rule.flags)
    let match
    let guard = 0
    while ((match = regex.exec(source)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex += 1
        continue
      }
      candidates.push({
        type: rule.type,
        severity: rule.severity,
        start: match.index,
        end: match.index + match[0].length,
        match: match[0],
        ruleIndex,
      })
      guard += 1
      if (guard > 10000) break
    }
  })

  candidates.sort((a, b) => (
    a.start - b.start
    || a.ruleIndex - b.ruleIndex
    || (b.end - b.start) - (a.end - a.start)
  ))

  const findings = []
  let occupiedUntil = -1
  for (const candidate of candidates) {
    if (candidate.start < occupiedUntil) continue
    findings.push({
      type: candidate.type,
      severity: candidate.severity,
      start: candidate.start,
      end: candidate.end,
      match: candidate.match,
    })
    occupiedUntil = candidate.end
  }
  return findings
}

export function redactText(text, rules) {
  const source = String(text ?? '')
  const findings = scanText(source, rules)
  let output = ''
  let cursor = 0
  for (const finding of findings) {
    output += source.slice(cursor, finding.start)
    output += `[REDACTED:${String(finding.type).toUpperCase()}]`
    cursor = finding.end
  }
  output += source.slice(cursor)
  return output
}

export function summarize(findings) {
  const list = Array.isArray(findings)
    ? findings.filter((finding) => finding && typeof finding === 'object')
    : []
  const byType = new Map()
  const bySeverity = { critical: 0, high: 0, medium: 0, low: 0, unknown: 0 }
  let highest = 'none'
  let highestRank = -1

  for (const finding of list) {
    const type = String(finding.type ?? 'unknown')
    byType.set(type, (byType.get(type) ?? 0) + 1)
    const severity = normalizeSeverity(finding.severity)
    bySeverity[severity] += 1
    if (SEVERITY_RANK[severity] > highestRank) {
      highestRank = SEVERITY_RANK[severity]
      highest = severity
    }
  }

  return {
    total: list.length,
    byType: [...byType.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([type, count]) => ({ type, count })),
    bySeverity,
    highest,
  }
}
