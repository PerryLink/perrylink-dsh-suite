/**
 * Pure Claude Code permission-rule parsing, migration, validation, and YAML
 * rendering. No DSH imports, no file access, no process.cwd().
 */

export const ACTIONS = Object.freeze(['allow', 'deny', 'ask'])

const YAML_SAFE = /^[A-Za-z0-9_./*:@+-][A-Za-z0-9_./*:@+ -]*$/
const YAML_RESERVED = /^(?:true|false|null|yes|no|on|off|~)$/i

function normalizeAction(value) {
  const action = String(value ?? '').trim().toLowerCase()
  return ACTIONS.includes(action) ? action : 'allow'
}

/**
 * Parses `Bash(npm run test:*)`, `Read(./src/**)`, or a bare `WebFetch` into
 * `{ action, tool, pattern, raw }`. A bare tool means the whole tool (`*`).
 * The pattern text is preserved rather than rewritten: Claude Code's `:*`
 * prefix shorthand is not the same syntax as a DSH glob.
 */
export function parseRule(raw, action = 'allow') {
  const text = String(raw ?? '').trim()
  if (!text) return null
  const normalizedAction = normalizeAction(action)
  const open = text.indexOf('(')
  if (open === -1) {
    return { action: normalizedAction, tool: text, pattern: '*', raw: text }
  }
  const tool = text.slice(0, open).trim()
  if (!tool) return null
  const rest = text.slice(open + 1)
  const pattern = (rest.endsWith(')') ? rest.slice(0, -1) : rest).trim()
  return {
    action: normalizedAction,
    tool,
    pattern: pattern || '*',
    raw: text,
  }
}

/**
 * Converts the `permissions` block of a Claude Code settings object. Malformed
 * groups and entries are reported as warnings and skipped; the function never
 * throws for bad settings data.
 */
export function migrateSettings(input) {
  const warnings = []
  let settings = input

  if (typeof settings === 'string') {
    try {
      settings = JSON.parse(settings)
    } catch {
      warnings.push('settings text is not valid JSON')
      settings = {}
    }
  }
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    if (settings !== undefined) warnings.push('settings is not an object')
    settings = {}
  }

  const permissions = settings.permissions
  const rules = []
  const byAction = { allow: 0, deny: 0, ask: 0 }

  if (permissions === undefined) {
    warnings.push('settings.permissions is missing')
  } else if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) {
    warnings.push('settings.permissions is not an object')
  } else {
    for (const action of ACTIONS) {
      const group = permissions[action]
      if (group === undefined) continue
      if (!Array.isArray(group)) {
        warnings.push(`permissions.${action} is not an array`)
        continue
      }
      group.forEach((entry, index) => {
        if (typeof entry !== 'string') {
          warnings.push(`permissions.${action}[${index}] is not a string`)
          return
        }
        const rule = parseRule(entry, action)
        if (!rule) {
          warnings.push(`permissions.${action}[${index}] is empty`)
          return
        }
        rules.push(rule)
        byAction[action] += 1
      })
    }
  }

  return { rules, byAction, warnings }
}

/**
 * Checks migrated rules for empty fields and contradictory or duplicate
 * `tool(pattern)` entries. Errors make the set invalid; warnings do not.
 */
export function validateRules(rules) {
  const list = Array.isArray(rules) ? rules : []
  const issues = []
  const seen = new Map()
  const add = (severity, code, message, index) => {
    issues.push({ severity, code, message, index })
  }

  list.forEach((rule, index) => {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
      add('error', 'invalid-rule', `rule ${index} is not an object`, index)
      return
    }
    const action = String(rule.action ?? '').trim().toLowerCase()
    const tool = String(rule.tool ?? '').trim()
    const pattern = String(rule.pattern ?? '').trim()
    const raw = String(rule.raw ?? '').trim()

    if (!ACTIONS.includes(action)) {
      add('error', 'invalid-action', `rule ${index} has an unknown action`, index)
    }
    if (!tool) add('error', 'empty-tool', `rule ${index} has an empty tool`, index)
    if (!pattern) add('error', 'empty-pattern', `rule ${index} has an empty pattern`, index)
    if (!raw && tool && pattern) {
      add('warning', 'missing-raw', `rule ${index} has no raw source text`, index)
    }
    if (!tool || !ACTIONS.includes(action)) return

    const key = `${tool.toLowerCase()}\u0000${pattern}`
    const previous = seen.get(key)
    if (!previous) {
      seen.set(key, { index, action })
      return
    }
    if (previous.action !== action) {
      add(
        'error',
        'conflicting-action',
        `rule ${index} conflicts with rule ${previous.index} for ${tool}(${pattern})`,
        index,
      )
    } else {
      add(
        'warning',
        'duplicate-rule',
        `rule ${index} duplicates rule ${previous.index} for ${tool}(${pattern})`,
        index,
      )
    }
  })

  const errors = issues.filter((issue) => issue.severity === 'error').length
  const warnings = issues.filter((issue) => issue.severity === 'warning').length
  return { total: list.length, valid: errors === 0, errors, warnings, issues }
}

function yamlScalar(value) {
  const text = String(value ?? '')
  if (text === '') return "''"
  const safe = text.length <= 120
    && YAML_SAFE.test(text)
    && !YAML_RESERVED.test(text)
    && !text.includes(': ')
    && !text.endsWith(' ')
  return safe ? text : JSON.stringify(text)
}

export function toYaml(rules) {
  const list = Array.isArray(rules) ? rules : []
  if (list.length === 0) return '[]\n'
  const lines = []
  for (const rule of list) {
    lines.push(`- action: ${yamlScalar(rule?.action)}`)
    lines.push(`  tool: ${yamlScalar(rule?.tool)}`)
    lines.push(`  pattern: ${yamlScalar(rule?.pattern)}`)
    lines.push(`  raw: ${yamlScalar(rule?.raw)}`)
  }
  return `${lines.join('\n')}\n`
}

export function exportRules(rules, format = 'json') {
  const list = Array.isArray(rules) ? rules : []
  if (String(format).toLowerCase() === 'yaml') return toYaml(list)
  return `${JSON.stringify({ rules: list }, null, 2)}\n`
}
