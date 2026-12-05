/**
 * Pure MCP tool policy logic. No DSH imports and no filesystem access, so
 * `node --test` runs standalone.
 */

export const ACTIONS = Object.freeze(['allow', 'ask', 'deny'])
export const DEFAULT_ACTION = 'ask'
export const ACTION_RANK = Object.freeze({ allow: 1, ask: 2, deny: 3 })

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function lower(value) {
  return text(value).toLowerCase()
}

export function normalizeAction(value, fallback = DEFAULT_ACTION) {
  const action = lower(value)
  return ACTIONS.includes(action) ? action : fallback
}

/** Normalize `{ rules }` or a bare array; invalid rules are dropped or fail closed. */
export function normalizeRules(input) {
  const raw = Array.isArray(input)
    ? input
    : Array.isArray(input?.rules)
      ? input.rules
      : []
  const rules = []
  raw.forEach((rule, index) => {
    if (!isPlainObject(rule)) return
    const server = text(rule.server)
    if (!server) return
    const tool = text(rule.tool)
    const action = lower(rule.action)
    rules.push({
      id: text(rule.id) || `rule-${index + 1}`,
      server,
      tool: tool && tool !== '*' ? tool : '*',
      action: ACTIONS.includes(action) ? action : 'deny',
      reason: text(rule.reason),
    })
  })
  return rules
}

export function normalizePolicy(input) {
  const rules = normalizeRules(input)
  const fallback = isPlainObject(input) && input.default !== undefined
    ? input.default
    : DEFAULT_ACTION
  return { rules, default: normalizeAction(fallback) }
}

export function ruleMatches(rule, target) {
  if (!isPlainObject(rule) || !isPlainObject(target)) return false
  const server = text(rule.server)
  const tool = text(rule.tool)
  const targetServer = text(target.server)
  const targetTool = text(target.tool)
  const serverMatch = server === '*' || lower(server) === lower(targetServer)
  const toolMatch = !tool || tool === '*' || lower(tool) === lower(targetTool)
  return serverMatch && toolMatch
}

/**
 * Return the winning action for `{ server, tool }`. All matching rules are
 * returned in `matched`; precedence is deny > ask > allow, then declaration
 * order. With no match the policy default is used, and a missing server or
 * tool fails closed with `deny`.
 */
export function checkMcpTool(rulesInput, targetInput) {
  const policy = normalizePolicy(rulesInput)
  const target = isPlainObject(targetInput) ? targetInput : {}
  const server = text(target.server)
  const tool = text(target.tool)

  if (!server || !tool) {
    return {
      action: 'deny',
      server,
      tool,
      matched: [],
      matchedIds: [],
      reason: 'server and tool are required',
      defaultAction: policy.default,
      defaultUsed: false,
    }
  }

  const matches = policy.rules.filter((rule) => ruleMatches(rule, { server, tool }))
  if (matches.length === 0) {
    return {
      action: policy.default,
      server,
      tool,
      matched: [],
      matchedIds: [],
      reason: `no matching rule; default is ${policy.default}`,
      defaultAction: policy.default,
      defaultUsed: true,
    }
  }

  const winning = matches
    .slice()
    .sort((left, right) => ACTION_RANK[right.action] - ACTION_RANK[left.action])[0]

  return {
    action: winning.action,
    server,
    tool,
    matched: matches.map((rule) => ({
      id: rule.id,
      action: rule.action,
      reason: rule.reason,
    })),
    matchedIds: matches.map((rule) => rule.id),
    reason: winning.reason || `matched rule ${winning.id}`,
    defaultAction: policy.default,
    defaultUsed: false,
  }
}

/**
 * Validate a policy without throwing. Errors make it invalid; warnings cover
 * recoverable issues such as an auto-generated id or an empty tool filter.
 */
export function validateRules(input) {
  const errors = []
  const warnings = []
  const source = Array.isArray(input) ? input : isPlainObject(input) ? input.rules : undefined
  const objectInput = isPlainObject(input)

  if (input !== undefined && input !== null && !Array.isArray(input) && !objectInput) {
    errors.push({ field: 'policy', message: 'must be an object or an array of rules' })
  }
  if (objectInput && input.default !== undefined && !ACTIONS.includes(lower(input.default))) {
    errors.push({ field: 'default', message: `must be one of ${ACTIONS.join(', ')}` })
  }

  let rules = []
  if (source === undefined) {
    if (objectInput) {
      warnings.push({ field: 'rules', message: 'no rules array; the default action applies' })
    }
  } else if (!Array.isArray(source)) {
    errors.push({ field: 'rules', message: 'must be an array' })
  } else {
    rules = source
  }

  const seenIds = new Set()
  const seenRules = new Set()
  rules.forEach((rule, index) => {
    const path = `rules[${index}]`
    if (!isPlainObject(rule)) {
      errors.push({ field: path, message: 'must be an object' })
      return
    }

    const id = text(rule.id)
    if (!id) {
      warnings.push({ field: `${path}.id`, message: 'missing id; one is generated when normalized' })
    } else if (seenIds.has(id)) {
      errors.push({ field: `${path}.id`, message: `duplicate id: ${id}` })
    } else {
      seenIds.add(id)
    }

    const server = text(rule.server)
    if (!server) errors.push({ field: `${path}.server`, message: 'must be a non-empty string' })

    if (rule.tool !== undefined) {
      if (typeof rule.tool !== 'string') {
        errors.push({ field: `${path}.tool`, message: 'must be a string when present' })
      } else if (!rule.tool.trim()) {
        warnings.push({ field: `${path}.tool`, message: 'empty tool filter means all tools' })
      }
    }

    if (!ACTIONS.includes(lower(rule.action))) {
      errors.push({ field: `${path}.action`, message: `must be one of ${ACTIONS.join(', ')}` })
    }

    if (rule.reason !== undefined && typeof rule.reason !== 'string') {
      warnings.push({ field: `${path}.reason`, message: 'must be a string when present' })
    }

    if (server && ACTIONS.includes(lower(rule.action))) {
      const key = `${server.toLowerCase()}\u0000${lower(rule.tool) || '*'}\u0000${lower(rule.action)}`
      if (seenRules.has(key)) {
        warnings.push({ field: path, message: 'duplicates an earlier rule' })
      } else {
        seenRules.add(key)
      }
    }
  })

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    rules: normalizeRules(input),
    defaultAction: normalizePolicy(input).default,
  }
}
