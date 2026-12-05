/**
 * Pure data-contract logic. No DSH imports, no filesystem, no clock, so
 * `node --test` can run without an installed Harness.
 */

export const CONTRACT_TYPES = Object.freeze(['string', 'number', 'integer', 'boolean'])
export const DIFF_KEYS = Object.freeze(['type', 'required', 'min', 'max', 'pattern', 'enum'])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function normalizeEnum(value) {
  if (!Array.isArray(value)) return []
  return value.filter((entry) => ['string', 'number', 'boolean'].includes(typeof entry))
}

function typeOfValue(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}

export function normalizeContract(input) {
  const contract = isPlainObject(input) ? input : {}
  const rawFields = isPlainObject(contract.fields) ? contract.fields : {}
  const errors = []
  if (!isPlainObject(input)) errors.push({ field: '', message: 'contract must be a JSON object' })
  else if (!isPlainObject(contract.fields)) errors.push({ field: '', message: 'contract.fields must be an object' })
  const fields = Object.create(null)
  for (const [name, raw] of Object.entries(rawFields)) {
    if (!isPlainObject(raw)) {
      errors.push({ field: name, message: 'field definition must be an object' })
      continue
    }
    let type = raw.type
    if (!CONTRACT_TYPES.includes(type)) {
      errors.push({ field: name, message: `unsupported field type: ${String(raw.type)}` })
      type = 'string'
    }
    fields[name] = {
      type,
      required: raw.required === true,
      min: toFiniteNumber(raw.min),
      max: toFiniteNumber(raw.max),
      pattern: typeof raw.pattern === 'string' ? raw.pattern : '',
      enum: normalizeEnum(raw.enum),
    }
  }
  return {
    name: typeof contract.name === 'string' && contract.name.trim() ? contract.name.trim() : 'unnamed-contract',
    fields,
    errors,
  }
}

function makeFinding(field, code, message, record) {
  const finding = { field: field ?? '', code, message }
  if (record !== undefined) finding.record = record
  return finding
}

function patternTable(contract) {
  const table = new Map()
  const findings = []
  for (const [field, definition] of Object.entries(contract.fields)) {
    if (!definition.pattern) continue
    try {
      table.set(field, new RegExp(definition.pattern))
    } catch {
      findings.push(makeFinding(field, 'invalid-pattern', `contract pattern is not a valid regular expression: ${definition.pattern}`))
    }
  }
  return { table, findings }
}

function typeMatches(definition, value) {
  switch (definition.type) {
    case 'string':
      return typeof value === 'string'
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
    case 'integer':
      return Number.isInteger(value)
    case 'boolean':
      return typeof value === 'boolean'
    default:
      return false
  }
}

function checkRecord(record, contract, patterns, recordIndex, findings, summary) {
  for (const [field, definition] of Object.entries(contract.fields)) {
    summary.checks += 1
    const value = record[field]
    const present = value !== undefined && value !== null && !(definition.type === 'string' && value === '')
    if (!present) {
      if (definition.required) {
        findings.push(makeFinding(field, 'missing', `required field is missing: ${field}`, recordIndex))
        summary.missing += 1
      }
      continue
    }
    if (!typeMatches(definition, value)) {
      findings.push(makeFinding(
        field,
        'type',
        `expected ${definition.type} but received ${typeOfValue(value)}`,
        recordIndex,
      ))
      summary.type += 1
      continue
    }
    if (definition.min !== null && value < definition.min) {
      findings.push(makeFinding(field, 'min', `value is below minimum ${definition.min}`, recordIndex))
      summary.range += 1
    }
    if (definition.max !== null && value > definition.max) {
      findings.push(makeFinding(field, 'max', `value is above maximum ${definition.max}`, recordIndex))
      summary.range += 1
    }
    const pattern = patterns.get(field)
    if (pattern && !pattern.test(value)) {
      findings.push(makeFinding(field, 'pattern', 'value does not match the contract pattern', recordIndex))
      summary.pattern += 1
    }
    if (definition.enum.length > 0 && !definition.enum.some((entry) => entry === value)) {
      findings.push(makeFinding(field, 'enum', `value is not one of: ${definition.enum.join(', ')}`, recordIndex))
      summary.enum += 1
    }
  }
}

/**
 * Validate one object, an array of objects, or malformed data against a
 * contract. Never throws for expected bad input.
 */
export function validateContract(data, contractInput) {
  const contract = normalizeContract(contractInput)
  const findings = []
  for (const error of contract.errors) {
    findings.push(makeFinding(error.field, 'invalid-contract', error.message))
  }
  const { table: patterns, findings: patternFindings } = patternTable(contract)
  findings.push(...patternFindings)

  const rows = Array.isArray(data) ? data : isPlainObject(data) ? [data] : []
  if (!Array.isArray(data) && !isPlainObject(data)) {
    findings.push(makeFinding('', 'invalid-data', 'data must be a JSON object or an array of objects'))
  }
  const summary = {
    records: rows.length,
    fields: Object.keys(contract.fields).length,
    checks: 0,
    findings: 0,
    missing: 0,
    type: 0,
    range: 0,
    pattern: 0,
    enum: 0,
    invalid: findings.length,
  }
  rows.forEach((row, index) => {
    const recordIndex = Array.isArray(data) ? index : undefined
    if (!isPlainObject(row)) {
      findings.push(makeFinding('', 'invalid-record', 'record must be a JSON object', recordIndex))
      summary.invalid += 1
      return
    }
    checkRecord(row, contract, patterns, recordIndex, findings, summary)
  })

  summary.findings = findings.length
  return {
    contract: { name: contract.name, fields: Object.keys(contract.fields).length },
    valid: findings.length === 0,
    findings,
    summary,
  }
}

function sameDefinition(left, right) {
  return DIFF_KEYS.every((key) => JSON.stringify(left[key]) === JSON.stringify(right[key]))
}

/**
 * Compare two contracts. Fields are changed when any normalized key differs;
 * `keys` lists those keys for review.
 */
export function diffContracts(a, b) {
  const left = normalizeContract(a)
  const right = normalizeContract(b)
  const leftNames = Object.keys(left.fields)
  const rightNames = Object.keys(right.fields)
  const added = rightNames.filter((name) => !Object.hasOwn(left.fields, name)).sort()
  const removed = leftNames.filter((name) => !Object.hasOwn(right.fields, name)).sort()
  const common = leftNames.filter((name) => Object.hasOwn(right.fields, name)).sort()
  const changed = []
  for (const name of common) {
    const from = left.fields[name]
    const to = right.fields[name]
    if (sameDefinition(from, to)) continue
    changed.push({
      field: name,
      from,
      to,
      keys: DIFF_KEYS.filter((key) => JSON.stringify(from[key]) !== JSON.stringify(to[key])),
    })
  }
  const unchanged = common.length - changed.length
  return {
    a: { name: left.name, fields: leftNames.length },
    b: { name: right.name, fields: rightNames.length },
    added,
    removed,
    changed,
    unchanged,
    summary: {
      added: added.length,
      removed: removed.length,
      changed: changed.length,
      unchanged,
    },
  }
}
