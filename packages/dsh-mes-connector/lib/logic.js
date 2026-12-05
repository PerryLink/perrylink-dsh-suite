/**
 * Pure MES/ERP field-mapping logic. No DSH imports, no filesystem access.
 *
 * A mapping is `{ sourceFields, targetFields, rules }`, where each rule is
 * `{ source, target, transform }` and transform is one of `direct`, `number`,
 * `date`, or `uppercase`. Records are flat JSON objects.
 */

export const TRANSFORMS = Object.freeze(['direct', 'number', 'date', 'uppercase'])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

/** Coerce a mapping into safe arrays. Invalid entries are dropped, not thrown. */
export function normalizeMapping(input) {
  const mapping = isPlainObject(input) ? input : {}
  const sourceFields = Array.isArray(mapping.sourceFields)
    ? mapping.sourceFields.map((field) => text(field)).filter(Boolean)
    : []
  const targetFields = Array.isArray(mapping.targetFields)
    ? mapping.targetFields.map((field) => text(field)).filter(Boolean)
    : []
  const rules = Array.isArray(mapping.rules)
    ? mapping.rules.filter(isPlainObject).map((rule) => ({
      source: text(rule.source),
      target: text(rule.target),
      transform: text(rule.transform).toLowerCase(),
    }))
    : []
  return { sourceFields, targetFields, rules }
}

function fieldListErrors(list, label, errors) {
  if (!Array.isArray(list)) {
    errors.push({
      code: 'missing-field-list',
      field: label,
      message: `mapping.${label} must be an array of field names`,
    })
    return []
  }
  const names = []
  list.forEach((value, index) => {
    if (text(value) === '') {
      errors.push({
        code: 'invalid-field-name',
        field: label,
        index,
        message: `mapping.${label}[${index}] must be a non-empty string`,
      })
      return
    }
    const name = text(value)
    if (names.includes(name)) {
      errors.push({
        code: 'duplicate-field',
        field: label,
        name,
        message: `mapping.${label} lists "${name}" more than once`,
      })
      return
    }
    names.push(name)
  })
  if (names.length === 0) {
    errors.push({
      code: 'empty-field-list',
      field: label,
      message: `mapping.${label} must contain at least one field name`,
    })
  }
  return names
}

/**
 * Validate a mapping. Checks missing/ill-typed field lists and rules, unknown
 * transforms, rules that reference undeclared fields, and duplicate targets.
 * Returns `{ ok, errors, warnings, summary }`; never throws.
 */
export function validateMapping(input) {
  const errors = []
  const warnings = []
  const mapping = isPlainObject(input) ? input : {}
  if (!isPlainObject(input)) {
    errors.push({ code: 'invalid-mapping', message: 'mapping must be a JSON object' })
  }

  const sourceFields = fieldListErrors(mapping.sourceFields, 'sourceFields', errors)
  const targetFields = fieldListErrors(mapping.targetFields, 'targetFields', errors)

  const rules = Array.isArray(mapping.rules) ? mapping.rules : []
  if (!Array.isArray(mapping.rules)) {
    errors.push({ code: 'missing-rules', message: 'mapping.rules must be an array' })
  } else if (rules.length === 0) {
    errors.push({ code: 'empty-rules', message: 'mapping.rules must contain at least one rule' })
  }

  const sourceSet = new Set(sourceFields)
  const targetSet = new Set(targetFields)
  const seenTargets = new Set()
  const usedSources = new Set()
  const usedTargets = new Set()
  const transforms = { direct: 0, number: 0, date: 0, uppercase: 0 }

  rules.forEach((rule, index) => {
    if (!isPlainObject(rule)) {
      errors.push({ code: 'invalid-rule', index, message: `mapping.rules[${index}] must be an object` })
      return
    }
    const source = text(rule.source)
    const target = text(rule.target)
    const transform = text(rule.transform).toLowerCase()

    if (!source) {
      errors.push({ code: 'missing-source', index, message: `mapping.rules[${index}].source is required` })
    } else if (!sourceSet.has(source)) {
      errors.push({
        code: 'unknown-source',
        index,
        source,
        message: `mapping.rules[${index}].source "${source}" is not listed in sourceFields`,
      })
    } else {
      usedSources.add(source)
    }

    if (!target) {
      errors.push({ code: 'missing-target', index, message: `mapping.rules[${index}].target is required` })
    } else if (!targetSet.has(target)) {
      errors.push({
        code: 'unknown-target',
        index,
        target,
        message: `mapping.rules[${index}].target "${target}" is not listed in targetFields`,
      })
    } else {
      usedTargets.add(target)
      if (seenTargets.has(target)) {
        errors.push({
          code: 'duplicate-target',
          index,
          target,
          message: `mapping.rules[${index}] maps to duplicate target "${target}"`,
        })
      } else {
        seenTargets.add(target)
      }
    }

    if (!transform) {
      errors.push({ code: 'missing-transform', index, message: `mapping.rules[${index}].transform is required` })
    } else if (!TRANSFORMS.includes(transform)) {
      errors.push({
        code: 'unknown-transform',
        index,
        transform,
        message: `mapping.rules[${index}].transform "${transform}" is not one of ${TRANSFORMS.join(', ')}`,
      })
    } else {
      transforms[transform] += 1
    }
  })

  for (const field of sourceFields) {
    if (!usedSources.has(field)) {
      warnings.push({ code: 'unused-source', field, message: `sourceFields "${field}" is not used by any rule` })
    }
  }
  for (const field of targetFields) {
    if (!usedTargets.has(field)) {
      warnings.push({ code: 'unmapped-target', field, message: `targetFields "${field}" is never produced by a rule` })
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary: {
      sourceFields: sourceFields.length,
      targetFields: targetFields.length,
      rules: rules.length,
      transforms,
    },
  }
}

function applyTransform(value, transform) {
  if (transform === 'direct') return { ok: true, value }
  if (typeof value === 'object' && value !== null) return { ok: false }
  if (transform === 'uppercase') return { ok: true, value: String(value).toUpperCase() }
  if (transform === 'number') {
    if (typeof value === 'boolean') return { ok: false }
    const raw = typeof value === 'string' ? value.trim().replace(/,/g, '') : value
    if (raw === '') return { ok: false }
    const number = Number(raw)
    return Number.isFinite(number) ? { ok: true, value: number } : { ok: false }
  }
  if (transform === 'date') {
    if (typeof value === 'boolean') return { ok: false }
    const time = typeof value === 'number' ? value : Date.parse(String(value).trim())
    if (!Number.isFinite(time)) return { ok: false }
    const date = new Date(time)
    if (Number.isNaN(date.getTime())) return { ok: false }
    return { ok: true, value: date.toISOString() }
  }
  return { ok: false }
}

function usableRules(mapping) {
  const normalized = normalizeMapping(mapping)
  const sources = new Set(normalized.sourceFields)
  const targets = new Set(normalized.targetFields)
  const seen = new Set()
  const rules = []
  for (const rule of normalized.rules) {
    if (!rule.source || !rule.target || !TRANSFORMS.includes(rule.transform)) continue
    if (!sources.has(rule.source) || !targets.has(rule.target)) continue
    if (seen.has(rule.target)) continue
    seen.add(rule.target)
    rules.push(rule)
  }
  return rules
}

/**
 * Summary of a mapping run. `mappedRows` counts input rows that are objects
 * (invalid rows are skipped). Errors are the row-level/value errors.
 */
export function summary(records, mapping, errors = [], validation = validateMapping(mapping)) {
  const normalized = normalizeMapping(mapping)
  const transforms = { direct: 0, number: 0, date: 0, uppercase: 0 }
  for (const rule of normalized.rules) {
    if (transforms[rule.transform] !== undefined) transforms[rule.transform] += 1
  }
  const list = Array.isArray(records) ? records : []
  return {
    inputRows: list.length,
    mappedRows: list.filter(isPlainObject).length,
    fields: normalized.targetFields.length,
    rules: normalized.rules.length,
    transforms,
    errors: Array.isArray(errors) ? errors.length : 0,
    mappingErrors: validation.errors.length,
    warnings: validation.warnings.length,
    ok: validation.ok && (Array.isArray(errors) ? errors.length === 0 : true),
  }
}

/**
 * Apply a mapping to an array of flat records. Each output object holds target
 * fields for one input row, in input order. Missing values and failed
 * transforms become per-row errors and `null` in the output; invalid rows are
 * skipped. The mapping is still applied when validation reports problems, and
 * the first rule wins for a duplicate target.
 */
export function mapRecords(recordsInput, mapping) {
  const validation = validateMapping(mapping)
  const normalized = normalizeMapping(mapping)
  const rowErrors = []

  if (!Array.isArray(recordsInput)) {
    rowErrors.push({ code: 'invalid-records', message: 'records must be an array of JSON objects' })
    return {
      ok: false,
      records: [],
      errors: rowErrors,
      mappingErrors: validation.errors,
      warnings: validation.warnings,
      summary: summary(recordsInput, mapping, rowErrors, validation),
    }
  }

  const rules = usableRules(mapping)
  const mapped = []
  recordsInput.forEach((record, index) => {
    const row = index + 1
    if (!isPlainObject(record)) {
      rowErrors.push({ code: 'invalid-record', row, message: `row ${row} is not a JSON object` })
      return
    }
    const values = {}
    for (const rule of rules) {
      const raw = record[rule.source]
      if (raw === undefined || raw === null || raw === '') {
        values[rule.target] = null
        rowErrors.push({
          code: 'missing-value',
          row,
          source: rule.source,
          target: rule.target,
          message: `row ${row}: source field "${rule.source}" is missing or empty`,
        })
        continue
      }
      const result = applyTransform(raw, rule.transform)
      if (!result.ok) {
        values[rule.target] = null
        rowErrors.push({
          code: 'transform-error',
          row,
          source: rule.source,
          target: rule.target,
          transform: rule.transform,
          message: `row ${row}: cannot apply "${rule.transform}" to source field "${rule.source}"`,
        })
        continue
      }
      values[rule.target] = result.value
    }
    mapped.push(values)
  })

  return {
    ok: validation.ok && rowErrors.length === 0,
    records: mapped,
    errors: rowErrors,
    mappingErrors: validation.errors,
    warnings: validation.warnings,
    summary: summary(recordsInput, mapping, rowErrors, validation),
  }
}
