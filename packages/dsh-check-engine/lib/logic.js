/**
 * Pure rule-pack engine. Supports regex rules (`required`, `forbidden`,
 * `extract`) and object-field rules (`required`, `min`, `max`, `equals`,
 * `pattern`). No DSH imports.
 */

const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info']

export function normalizePack(input) {
  const pack = input && typeof input === 'object' ? input : {}
  const rules = Array.isArray(pack.rules) ? pack.rules : []
  return {
    id: String(pack.id ?? 'unnamed-pack'),
    name: String(pack.name ?? pack.id ?? 'Unnamed pack'),
    version: String(pack.version ?? '0.0.0'),
    description: String(pack.description ?? ''),
    rules: rules
      .filter((rule) => rule && typeof rule === 'object')
      .map((rule, index) => ({
        id: String(rule.id ?? `R-${index + 1}`),
        type: ['regex', 'field'].includes(rule.type) ? rule.type : 'regex',
        severity: SEVERITIES.includes(rule.severity) ? rule.severity : 'medium',
        message: String(rule.message ?? rule.id ?? 'Rule finding'),
        mode: ['required', 'forbidden', 'extract'].includes(rule.mode) ? rule.mode : 'required',
        pattern: typeof rule.pattern === 'string' ? rule.pattern : '',
        flags: typeof rule.flags === 'string' ? rule.flags : 'g',
        field: typeof rule.field === 'string' ? rule.field : '',
        min: Number.isFinite(Number(rule.min)) ? Number(rule.min) : undefined,
        max: Number.isFinite(Number(rule.max)) ? Number(rule.max) : undefined,
        equals: rule.equals,
        required: rule.required !== false,
      })),
  }
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length
}

function excerpt(text, index, length = 80) {
  const start = Math.max(0, index - 20)
  const value = text.slice(start, start + length).replace(/\s+/g, ' ').trim()
  return value.length < text.slice(index, index + length).trim().length ? `${value}…` : value
}

export function getPath(value, field) {
  return String(field)
    .split('.')
    .filter(Boolean)
    .reduce((current, key) => (current == null ? undefined : current[key]), value)
}

function regexFindings(rule, text) {
  if (!rule.pattern) return []
  let regex
  try {
    regex = new RegExp(rule.pattern, rule.flags)
  } catch (error) {
    return [{
      ruleId: rule.id,
      severity: 'low',
      message: `Invalid regex in rule ${rule.id}: ${error.message}`,
      kind: 'rule-error',
    }]
  }
  const matches = [...text.matchAll(regex)]
  if (rule.mode === 'forbidden') {
    return matches.slice(0, 20).map((match) => ({
      ruleId: rule.id,
      severity: rule.severity,
      message: rule.message,
      kind: 'forbidden-match',
      line: lineOf(text, match.index ?? 0),
      excerpt: excerpt(text, match.index ?? 0),
    }))
  }
  if (rule.mode === 'extract') {
    return matches.slice(0, 20).map((match) => ({
      ruleId: rule.id,
      severity: 'info',
      message: rule.message,
      kind: 'extracted',
      line: lineOf(text, match.index ?? 0),
      excerpt: excerpt(text, match.index ?? 0),
      value: match[1] ?? match[0],
    }))
  }
  if (matches.length === 0) {
    return [{
      ruleId: rule.id,
      severity: rule.severity,
      message: rule.message,
      kind: 'missing-required',
    }]
  }
  return []
}

function fieldFindings(rule, data) {
  if (!rule.field) return []
  const value = getPath(data, rule.field)
  const findings = []
  const empty = value === undefined || value === null || value === ''
  if (rule.required && empty) {
    findings.push({
      ruleId: rule.id,
      severity: rule.severity,
      message: rule.message,
      kind: 'missing-field',
      field: rule.field,
    })
    return findings
  }
  if (empty) return findings
  if (rule.equals !== undefined && String(value) !== String(rule.equals)) {
    findings.push({
      ruleId: rule.id,
      severity: rule.severity,
      message: rule.message,
      kind: 'field-mismatch',
      field: rule.field,
      value,
    })
  }
  const number = Number(value)
  if (Number.isFinite(number)) {
    if (rule.min !== undefined && number < rule.min) {
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
        kind: 'below-min',
        field: rule.field,
        value: number,
        min: rule.min,
      })
    }
    if (rule.max !== undefined && number > rule.max) {
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
        kind: 'above-max',
        field: rule.field,
        value: number,
        max: rule.max,
      })
    }
  }
  if (rule.pattern) {
    let regex
    try {
      regex = new RegExp(rule.pattern)
    } catch {
      return findings
    }
    if (!regex.test(String(value))) {
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
        kind: 'field-pattern',
        field: rule.field,
        value,
      })
    }
  }
  return findings
}

export function runPack(packInput, input = {}) {
  const pack = normalizePack(packInput)
  const text = typeof input.text === 'string' ? input.text : ''
  const data = input.data && typeof input.data === 'object' ? input.data : undefined
  const findings = []
  for (const rule of pack.rules) {
    if (rule.type === 'regex') findings.push(...regexFindings(rule, text))
    else findings.push(...fieldFindings(rule, data))
  }
  const summary = { total: findings.length, critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  return { pack: { id: pack.id, name: pack.name, version: pack.version }, findings, summary }
}

export function toSarif(packInput, result) {
  const pack = normalizePack(packInput)
  const level = (severity) => (severity === 'critical' || severity === 'high' ? 'error' : severity === 'medium' ? 'warning' : 'note')
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [{
      tool: {
        driver: {
          name: 'dsh-check-engine',
          informationUri: 'https://github.com/PerryLink/dsh-check-engine',
          rules: pack.rules.map((rule) => ({
            id: rule.id,
            shortDescription: { text: rule.message },
            defaultConfiguration: { level: level(rule.severity) },
          })),
        },
      },
      results: result.findings.map((finding) => ({
        ruleId: finding.ruleId,
        level: level(finding.severity),
        message: { text: finding.message },
        locations: finding.line
          ? [{ physicalLocation: { artifactLocation: { uri: 'input.txt' }, region: { startLine: finding.line } } }]
          : [],
      })),
    }],
  }
}

export function listPacks(packs) {
  return Object.entries(packs).map(([id, pack]) => {
    const normalized = normalizePack(pack)
    return { id, name: normalized.name, version: normalized.version, rules: normalized.rules.length }
  })
}
