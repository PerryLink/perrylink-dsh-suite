/**
 * Pure approval-rule logic. Rules are data:
 *   { rules: [{ id, tool?, risk?, amountOver?, action, reason }] }
 *
 * Precedence is deny > ask > allow. When nothing matches, the safe default is
 * `ask`. No DSH imports and no filesystem access.
 */

export const ACTIONS = ['allow', 'ask', 'deny']
export const RISK_LEVELS = ['low', 'medium', 'high', 'critical']

const ACTION_PRIORITY = { allow: 1, ask: 2, deny: 3 }

function asString(value) {
  return typeof value === 'string' ? value : String(value ?? '')
}

function extractRules(input) {
  if (Array.isArray(input)) return { rules: input, shapeValid: true }
  if (input && typeof input === 'object' && Array.isArray(input.rules)) {
    return { rules: input.rules, shapeValid: true }
  }
  return { rules: [], shapeValid: false }
}

function normalizeRule(rule, index) {
  const source = rule && typeof rule === 'object' && !Array.isArray(rule) ? rule : {}
  const rawId = asString(source.id).trim()
  const rawTool = source.tool
  const toolValid = rawTool === undefined || rawTool === null || typeof rawTool === 'string'
  const rawRisk = typeof source.risk === 'string' ? source.risk.trim().toLowerCase() : ''
  const riskValid = source.risk === undefined || source.risk === null
    || (typeof source.risk === 'string' && (rawRisk === '' || RISK_LEVELS.includes(rawRisk)))
  const actionValid = ACTIONS.includes(source.action)
  const amountOver = source.amountOver === undefined || source.amountOver === null
    ? null
    : Number(source.amountOver)
  const amountValid = amountOver === null || (Number.isFinite(amountOver) && amountOver >= 0)
  return {
    index,
    id: rawId || `rule-${index + 1}`,
    explicitId: rawId !== '',
    tool: typeof rawTool === 'string' && rawTool.trim() !== '' ? rawTool.trim() : '*',
    risk: RISK_LEVELS.includes(rawRisk) ? rawRisk : '',
    amountOver: amountValid ? amountOver : null,
    action: actionValid ? source.action : 'invalid',
    reason: asString(source.reason).trim(),
    toolValid,
    riskValid,
    actionValid,
    amountValid,
  }
}

export function normalizeRules(input) {
  const { rules } = extractRules(input)
  return {
    rules: rules
      .filter((rule) => rule && typeof rule === 'object' && !Array.isArray(rule))
      .map((rule, index) => normalizeRule(rule, index)),
  }
}

/**
 * Validate rule data. Expected bad data becomes error objects, never throws.
 */
export function validateRules(input) {
  const { rules, shapeValid } = extractRules(input)
  const errors = []
  const warnings = []
  if (!shapeValid) {
    errors.push({ code: 'invalid-rules', message: 'rules must be an array or an object with a rules array' })
  }
  for (const [index, rule] of rules.entries()) {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
      errors.push({ code: 'invalid-rule', index, message: `rule at index ${index} must be an object` })
    }
  }
  const normalized = normalizeRules(input).rules
  const seen = new Set()
  for (const rule of normalized) {
    if (!rule.explicitId) {
      errors.push({ code: 'missing-id', ruleId: rule.id, message: 'rule requires a non-empty id' })
    } else if (seen.has(rule.id)) {
      errors.push({ code: 'duplicate-id', ruleId: rule.id, message: `rule id "${rule.id}" is duplicated` })
    }
    if (rule.explicitId) seen.add(rule.id)
    if (!rule.actionValid) {
      errors.push({
        code: 'invalid-action',
        ruleId: rule.id,
        message: `rule "${rule.id}" action must be allow, ask, or deny`,
      })
    }
    if (!rule.riskValid) {
      errors.push({
        code: 'invalid-risk',
        ruleId: rule.id,
        message: `rule "${rule.id}" risk must be low, medium, high, or critical`,
      })
    }
    if (!rule.toolValid) {
      errors.push({ code: 'invalid-tool', ruleId: rule.id, message: `rule "${rule.id}" tool must be a string` })
    }
    if (!rule.amountValid) {
      errors.push({
        code: 'invalid-amount',
        ruleId: rule.id,
        message: `rule "${rule.id}" amountOver must be a finite number >= 0`,
      })
    }
  }
  if (shapeValid && rules.length === 0) {
    warnings.push({ code: 'empty-rules', message: 'no rules configured; every request will default to ask' })
  }
  return {
    valid: errors.length === 0,
    count: normalized.length,
    errors,
    warnings,
  }
}

export function toolMatches(pattern, tool) {
  const value = String(pattern ?? '*').trim().toLowerCase()
  const name = asString(tool).trim().toLowerCase()
  if (!value || value === '*') return true
  if (!name) return false
  const source = value
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.')
  return new RegExp(`^${source}$`, 'i').test(name)
}

export function normalizeRequest(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const rawRisk = typeof source.risk === 'string' ? source.risk.trim().toLowerCase() : ''
  const rawAmount = source.amount
  const amount = rawAmount === undefined || rawAmount === null || rawAmount === ''
    ? null
    : Number(rawAmount)
  return {
    tool: asString(source.tool).trim(),
    risk: RISK_LEVELS.includes(rawRisk) ? rawRisk : '',
    amount: Number.isFinite(amount) ? amount : null,
  }
}

export function ruleMatches(rule, request) {
  if (rule.tool !== '*' && !toolMatches(rule.tool, request.tool)) return false
  if (rule.risk) {
    if (!request.risk) return false
    if (RISK_LEVELS.indexOf(request.risk) < RISK_LEVELS.indexOf(rule.risk)) return false
  }
  if (rule.amountOver !== null) {
    if (request.amount === null || request.amount <= rule.amountOver) return false
  }
  return true
}

/**
 * Evaluate one request against the rules. All matching rules are returned in
 * `matched`; the winning action follows deny > ask > allow, then declaration
 * order. No match means `ask`.
 */
export function evaluateApproval(rulesInput, requestInput) {
  const { rules } = normalizeRules(rulesInput)
  const request = normalizeRequest(requestInput)
  const usable = rules.filter((rule) => (
    rule.actionValid && rule.toolValid && rule.riskValid && rule.amountValid
  ))
  const matches = usable.filter((rule) => ruleMatches(rule, request))
  const winner = matches
    .slice()
    .sort((a, b) => (ACTION_PRIORITY[b.action] - ACTION_PRIORITY[a.action]) || (a.index - b.index))[0]
  const matched = matches.map((rule) => ({
    id: rule.id,
    action: rule.action,
    reason: rule.reason,
  }))
  return {
    action: winner ? winner.action : 'ask',
    matched,
    reason: winner
      ? (winner.reason || `matched rule "${winner.id}"`)
      : 'no matching rule; default action is ask',
    matchedRuleId: winner?.id ?? '',
    defaultApplied: !winner,
    request,
  }
}
