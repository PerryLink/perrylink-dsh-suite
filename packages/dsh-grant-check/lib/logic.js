/**
 * Pure grant-application checklist logic. No DSH imports.
 *
 * A checklist is `{ id, name, version, rules: [...] }`. Rule types:
 * - `section` — the named section must be present (with enough body text);
 * - `regex`   — `required` or `forbidden` pattern over the application text;
 * - `sum`     — budget line items must add up to the stated total.
 */

export const DEFAULT_CHECKLIST = Object.freeze({
  id: 'blank-checklist',
  name: 'Blank checklist',
  version: '0.0.0',
  rules: [],
})

const RULE_TYPES = ['section', 'regex', 'sum']
const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info']
const MAX_REGEX_FINDINGS = 20

const HEADING_PREFIX = /^\s*(?:#{1,6}\s*|(?:第[一二三四五六七八九十百0-9]+[章节条部分]\s*)|(?:[（(][一二三四五六七八九十]+[)）]\s*)|(?:[一二三四五六七八九十]+[、.．]\s*)|(?:[（(]?[0-9]+(?:\.[0-9]+)*[)）.、．]\s*)|(?:[A-Za-z][.)]\s*))/

function toNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6
}

/** Read a dotted path from a JSON object; returns undefined when absent. */
export function getPath(value, field) {
  return String(field)
    .split('.')
    .filter(Boolean)
    .reduce((current, key) => (current == null ? undefined : current[key]), value)
}

export function normalizeChecklist(input) {
  const checklist = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const rules = Array.isArray(checklist.rules) ? checklist.rules : []
  return {
    id: String(checklist.id ?? 'unnamed-checklist'),
    name: String(checklist.name ?? checklist.id ?? 'Unnamed checklist'),
    version: String(checklist.version ?? '0.0.0'),
    rules: rules
      .filter((rule) => rule && typeof rule === 'object' && !Array.isArray(rule))
      .map((rule, index) => ({
        id: String(rule.id ?? `G-${index + 1}`),
        type: RULE_TYPES.includes(rule.type) ? rule.type : 'section',
        severity: SEVERITIES.includes(rule.severity) ? rule.severity : 'medium',
        message: String(rule.message ?? rule.id ?? 'Checklist finding'),
        section: String(rule.section ?? ''),
        aliases: Array.isArray(rule.aliases) ? rule.aliases.map(String).filter(Boolean) : [],
        minChars: Number.isFinite(Number(rule.minChars)) && Number(rule.minChars) > 0 ? Number(rule.minChars) : 0,
        required: rule.required !== false,
        pattern: typeof rule.pattern === 'string' ? rule.pattern : '',
        flags: typeof rule.flags === 'string' ? rule.flags : 'g',
        mode: ['required', 'forbidden'].includes(rule.mode) ? rule.mode : 'required',
        itemsField: String(rule.itemsField ?? 'budget.items'),
        totalField: String(rule.totalField ?? 'budget.total'),
        amountKeys: Array.isArray(rule.amountKeys) && rule.amountKeys.length
          ? rule.amountKeys.map(String).filter(Boolean)
          : ['amount', 'value', 'budget', '金额'],
        tolerance: Number.isFinite(Number(rule.tolerance)) && Number(rule.tolerance) >= 0
          ? Number(rule.tolerance)
          : 0.01,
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

function isHeadingLike(line) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.length > 40) return false
  return HEADING_PREFIX.test(line)
}

function findSection(lines, names) {
  for (let index = 0; index < lines.length; index += 1) {
    const stripped = lines[index].replace(HEADING_PREFIX, '').trim()
    if (!stripped) continue
    for (const name of names) {
      if (!stripped.startsWith(name)) continue
      const remainder = stripped.slice(name.length).replace(/^[\s:：,，.。、-]+/, '')
      return { index, name, remainder }
    }
  }
  return null
}

function sectionSize(lines, startIndex, remainder = '') {
  let length = remainder.replace(/\s+/g, '').length
  for (let index = startIndex; index < lines.length; index += 1) {
    if (isHeadingLike(lines[index])) break
    length += lines[index].replace(/\s+/g, '').length
  }
  return length
}

function sectionFindings(rule, text) {
  if (!rule.section) {
    return [{
      ruleId: rule.id,
      type: 'section',
      severity: 'low',
      status: 'rule-error',
      message: `section rule ${rule.id} has no section name`,
    }]
  }
  const names = [rule.section, ...rule.aliases]
  const lines = typeof text === 'string' ? text.split(/\r?\n/) : []
  const found = findSection(lines, names)
  if (!found) {
    const inlineIndex = names.reduce((best, name) => {
      const index = text.indexOf(name)
      return index >= 0 && (best < 0 || index < best) ? index : best
    }, -1)
    if (inlineIndex >= 0) return []
    return [{
      ruleId: rule.id,
      type: 'section',
      severity: rule.severity,
      status: 'missing',
      section: rule.section,
      message: rule.message,
    }]
  }
  if (rule.minChars > 0) {
    const length = sectionSize(lines, found.index + 1, found.remainder)
    if (length < rule.minChars) {
      return [{
        ruleId: rule.id,
        type: 'section',
        severity: rule.severity,
        status: 'too-short',
        section: rule.section,
        length,
        minChars: rule.minChars,
        message: `${rule.message} (section body ~${length} chars; expected at least ${rule.minChars})`,
      }]
    }
  }
  return []
}

function regexFindings(rule, text) {
  if (!rule.pattern) {
    return [{
      ruleId: rule.id,
      type: 'regex',
      severity: 'low',
      status: 'rule-error',
      message: `regex rule ${rule.id} has no pattern`,
    }]
  }
  let regex
  try {
    regex = new RegExp(rule.pattern, rule.flags)
  } catch (error) {
    return [{
      ruleId: rule.id,
      type: 'regex',
      severity: 'low',
      status: 'rule-error',
      message: `invalid regex in rule ${rule.id}: ${error.message}`,
    }]
  }
  const matches = [...String(text).matchAll(regex)]
  if (rule.mode === 'forbidden') {
    return matches.slice(0, MAX_REGEX_FINDINGS).map((match) => ({
      ruleId: rule.id,
      type: 'regex',
      severity: rule.severity,
      status: 'forbidden-match',
      line: lineOf(text, match.index ?? 0),
      excerpt: excerpt(text, match.index ?? 0),
      message: rule.message,
    }))
  }
  if (matches.length === 0) {
    return [{
      ruleId: rule.id,
      type: 'regex',
      severity: rule.severity,
      status: 'missing-required',
      message: rule.message,
    }]
  }
  return []
}

function readAmount(item, keys) {
  if (typeof item === 'number') return Number.isFinite(item) ? item : null
  if (!item || typeof item !== 'object') return null
  for (const key of keys) {
    const value = getPath(item, key) ?? item[key]
    const number = toNumberOrNull(value)
    if (number !== null) return number
  }
  return null
}

/**
 * Verify that budget line items sum to the stated total. Returns one finding on
 * mismatch, on missing input, or on a non-numeric item.
 */
export function sumRule(ruleInput, data) {
  const rule = normalizeChecklist({ rules: [ruleInput] }).rules[0]
  if (!rule) {
    return [{
      ruleId: 'unknown',
      type: 'sum',
      severity: 'low',
      status: 'rule-error',
      message: 'sum rule is missing or malformed',
    }]
  }
  const base = {
    ruleId: rule.id,
    type: 'sum',
    severity: rule.severity,
    itemsField: rule.itemsField,
    totalField: rule.totalField,
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return [{
      ...base,
      severity: 'info',
      status: 'no-data',
      message: 'no structured data supplied; budget sum was not verified',
    }]
  }
  const items = getPath(data, rule.itemsField)
  if (!Array.isArray(items) || items.length === 0) {
    return [{
      ...base,
      status: 'missing-items',
      message: rule.message,
    }]
  }
  const total = toNumberOrNull(getPath(data, rule.totalField))
  if (total === null) {
    return [{
      ...base,
      status: 'missing-total',
      message: rule.message,
    }]
  }
  const amounts = []
  const invalid = []
  items.forEach((item, index) => {
    const amount = readAmount(item, rule.amountKeys)
    if (amount === null) invalid.push(index)
    else amounts.push(amount)
  })
  if (invalid.length > 0) {
    return [{
      ...base,
      status: 'invalid-items',
      invalidIndexes: invalid,
      message: `${rule.message} (${invalid.length} item(s) have no numeric amount)`,
    }]
  }
  const sum = roundMoney(amounts.reduce((accumulator, amount) => accumulator + amount, 0))
  const difference = roundMoney(sum - total)
  if (Math.abs(difference) <= rule.tolerance) return []
  return [{
    ...base,
    status: 'mismatch',
    sum,
    total,
    difference,
    message: `${rule.message} (items sum ${sum}; stated total ${total}; difference ${difference})`,
  }]
}

/**
 * Run every checklist rule over `{ text, data }` and count outcomes per rule.
 * Rules whose only finding is `no-data` are reported as skipped, not failed.
 */
export function checkGrant(input, checklistInput) {
  const checklist = normalizeChecklist(checklistInput)
  const safeInput = input && typeof input === 'object' ? input : {}
  const text = typeof safeInput.text === 'string' ? safeInput.text : ''
  const data = safeInput.data && typeof safeInput.data === 'object' && !Array.isArray(safeInput.data)
    ? safeInput.data
    : undefined

  const findings = []
  for (const rule of checklist.rules) {
    if (rule.type === 'section') findings.push(...sectionFindings(rule, text))
    else if (rule.type === 'regex') findings.push(...regexFindings(rule, text))
    else findings.push(...sumRule(rule, data))
  }

  const failedRules = new Set()
  const skippedRules = new Set()
  for (const finding of findings) {
    if (finding.status === 'no-data') skippedRules.add(finding.ruleId)
    else failedRules.add(finding.ruleId)
  }
  for (const id of failedRules) skippedRules.delete(id)

  const passed = Math.max(0, checklist.rules.length - failedRules.size - skippedRules.size)
  const verifiable = passed + failedRules.size
  const summary = {
    rules: checklist.rules.length,
    passed,
    failed: failedRules.size,
    skipped: skippedRules.size,
    findings: findings.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
    score: verifiable === 0 ? 100 : Math.round((passed / verifiable) * 100),
  }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  return {
    checklist: { id: checklist.id, name: checklist.name, version: checklist.version },
    findings,
    summary,
  }
}
