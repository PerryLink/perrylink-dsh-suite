/**
 * Pure per-agent identity registry logic. No DSH imports, so `node --test`
 * can run this without an installed Harness.
 *
 * Registry shape:
 *   { agents: { <id>: { identity, scopes: [], tools: [], expiresAt } } }
 *
 * A missing or unparseable expiry is treated as expired (fail closed).
 */

const DECISIONS = Object.freeze(['allow', 'deny', 'expired'])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function normalizeIdentity(value) {
  if (typeof value === 'string') return value.trim()
  if (isPlainObject(value)) return { ...value }
  return ''
}

function normalizeStringList(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(
    value
      .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
      .filter(Boolean),
  )]
}

/** Parse an expiry into an ISO string. Invalid values are preserved but
 * marked invalid so `check` can fail closed. */
function parseExpiresAt(value) {
  if (value === undefined || value === null || value === '') return { value: null, valid: true }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return { value: String(value), valid: false }
    return { value: value.toISOString(), valid: true }
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { value: String(value), valid: false }
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return { value: String(value), valid: false }
    return { value: date.toISOString(), valid: true }
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return { value: null, valid: true }
    const date = new Date(trimmed)
    if (Number.isNaN(date.getTime())) return { value: trimmed, valid: false }
    return { value: date.toISOString(), valid: true }
  }
  return { value: String(value), valid: false }
}

function toMillis(value) {
  if (value === undefined || value === null) return Date.now()
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) throw new Error('invalid now value')
    return value.getTime()
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const millis = Date.parse(value)
    if (!Number.isNaN(millis)) return millis
  }
  throw new Error(`invalid now value: ${String(value)}`)
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Exact match, `*`, or a wildcard pattern such as `db_*`. */
function matches(patterns, value) {
  return patterns.some((pattern) => {
    if (pattern === '*') return true
    if (!pattern.includes('*')) return pattern === value
    const regex = new RegExp(`^${pattern.split('*').map(escapeRegExp).join('.*')}$`)
    return regex.test(value)
  })
}

/**
 * Return a defensive copy of a registry with normalized agent fields.
 * Non-object agents are dropped; unknown top-level fields are preserved.
 */
export function normalizeRegistry(input) {
  const source = isPlainObject(input) ? input : {}
  const rawAgents = isPlainObject(source.agents) ? source.agents : {}
  const agents = {}

  for (const [rawId, rawAgent] of Object.entries(rawAgents)) {
    const agentId = String(rawId).trim()
    if (!agentId || !isPlainObject(rawAgent)) continue
    agents[agentId] = {
      identity: normalizeIdentity(rawAgent.identity),
      scopes: normalizeStringList(rawAgent.scopes),
      tools: normalizeStringList(rawAgent.tools),
      expiresAt: parseExpiresAt(rawAgent.expiresAt).value,
    }
  }

  return { ...source, agents }
}

/**
 * Bind or update one agent. Omitted fields keep their previous values, so a
 * rebind may update only scopes or only the expiry. Returns a new registry;
 * the input is not mutated.
 */
export function bind(registryInput, input = {}) {
  const base = normalizeRegistry(registryInput)
  const payload = isPlainObject(input) ? input : {}
  const agentId = String(payload.agentId ?? payload.id ?? '').trim()
  if (!agentId) throw new Error('bind requires a non-empty agentId')

  const previous = base.agents[agentId] ?? {
    identity: '',
    scopes: [],
    tools: [],
    expiresAt: null,
  }

  const identity = Object.hasOwn(payload, 'identity')
    ? normalizeIdentity(payload.identity)
    : previous.identity
  const scopes = Object.hasOwn(payload, 'scopes')
    ? normalizeStringList(payload.scopes)
    : previous.scopes
  const tools = Object.hasOwn(payload, 'tools')
    ? normalizeStringList(payload.tools)
    : previous.tools

  let expiresAt = previous.expiresAt
  if (Object.hasOwn(payload, 'expiresAt')) {
    const parsed = parseExpiresAt(payload.expiresAt)
    if (!parsed.valid) throw new Error(`invalid expiresAt: ${String(payload.expiresAt)}`)
    expiresAt = parsed.value
  }

  return {
    ...base,
    agents: {
      ...base.agents,
      [agentId]: { identity, scopes, tools, expiresAt },
    },
  }
}

function decision(decisionValue, reason, extra) {
  return {
    decision: decisionValue,
    allowed: decisionValue === 'allow',
    reason,
    agentId: '',
    tool: '',
    scope: '',
    expiresAt: null,
    ...extra,
  }
}

/**
 * Check whether an agent may use a tool/scope at a point in time.
 * Returns `{ decision: 'allow' | 'deny' | 'expired', allowed, reason }`.
 * Reason codes: `allowed`, `missing-agent-id`, `unknown-agent`, `expired`,
 * `invalid-expiry`, `tool-not-allowed`, `scope-not-allowed`.
 */
export function check(registryInput, input = {}) {
  const request = isPlainObject(input) ? input : {}
  const agentId = String(request.agentId ?? request.id ?? '').trim()
  const tool = typeof request.tool === 'string' ? request.tool.trim() : ''
  const scope = typeof request.scope === 'string' ? request.scope.trim() : ''
  const base = { agentId, tool, scope }

  if (!agentId) return decision('deny', 'missing-agent-id', base)

  const agent = normalizeRegistry(registryInput).agents[agentId]
  if (!agent) return decision('deny', 'unknown-agent', base)

  const expiry = parseExpiresAt(agent.expiresAt)
  const expiresAt = expiry.value
  if (!expiry.valid) return decision('expired', 'invalid-expiry', { ...base, expiresAt })
  const nowMs = toMillis(request.now)
  if (expiresAt !== null && Date.parse(expiresAt) <= nowMs) {
    return decision('expired', 'expired', { ...base, expiresAt })
  }

  if (tool && !matches(agent.tools, tool)) {
    return decision('deny', 'tool-not-allowed', { ...base, expiresAt })
  }
  if (scope && !matches(agent.scopes, scope)) {
    return decision('deny', 'scope-not-allowed', { ...base, expiresAt })
  }
  return decision('allow', 'allowed', { ...base, expiresAt })
}

/** List agents sorted by id with an `expired` flag. */
export function listIdentities(registryInput, now) {
  const nowMs = toMillis(now)
  return Object.entries(normalizeRegistry(registryInput).agents)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([agentId, agent]) => {
      const expiry = parseExpiresAt(agent.expiresAt)
      return {
        agentId,
        identity: agent.identity,
        scopes: agent.scopes,
        tools: agent.tools,
        expiresAt: agent.expiresAt,
        expired: !expiry.valid || (expiry.value !== null && Date.parse(expiry.value) <= nowMs),
      }
    })
}

/** Build the JSONL audit record appended by `identity_check`. */
export function auditRecord(result, ts) {
  const value = isPlainObject(result) ? result : {}
  const decisionValue = DECISIONS.includes(value.decision) ? value.decision : 'deny'
  return {
    ts: typeof ts === 'string' && ts.trim() ? ts.trim() : new Date().toISOString(),
    agentId: String(value.agentId ?? ''),
    tool: String(value.tool ?? ''),
    scope: String(value.scope ?? ''),
    decision: decisionValue,
    allowed: decisionValue === 'allow',
    reason: String(value.reason ?? 'unknown'),
    expiresAt: typeof value.expiresAt === 'string' && value.expiresAt ? value.expiresAt : null,
  }
}

export { DECISIONS }
