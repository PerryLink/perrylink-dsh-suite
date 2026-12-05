/**
 * Pure MCP gateway logic: registry normalization, glob-style tool matching,
 * policy decisions, registry updates, and audit records. No DSH imports and
 * no filesystem access, so `node --test` runs standalone.
 */

const TRANSPORTS = ['stdio', 'http']
const RISKS = ['low', 'medium', 'high', 'critical']
const DEFAULT_RISK = 'medium'

function normalizePatterns(input) {
  const list = Array.isArray(input) ? input : []
  const seen = new Set()
  const patterns = []
  for (const item of list) {
    const raw = typeof item === 'string'
      ? item
      : item && typeof item === 'object'
        ? item.name ?? item.tool
        : ''
    const pattern = String(raw ?? '').trim()
    if (!pattern || seen.has(pattern)) continue
    seen.add(pattern)
    patterns.push(pattern)
  }
  return patterns
}

/**
 * Normalize one server entry. Returns null when it has no usable name.
 * Transport defaults to http when a URL is present, otherwise stdio.
 */
export function normalizeServer(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const name = String(input.name ?? '').trim()
  if (!name) return null
  const command = typeof input.command === 'string' ? input.command.trim() : ''
  const url = typeof input.url === 'string' ? input.url.trim() : ''
  const transport = TRANSPORTS.includes(input.transport)
    ? input.transport
    : url && !command
      ? 'http'
      : 'stdio'
  return {
    name,
    transport,
    command,
    url,
    tools: normalizePatterns(input.tools),
    allow: normalizePatterns(input.allow),
    deny: normalizePatterns(input.deny),
    risk: RISKS.includes(input.risk) ? input.risk : DEFAULT_RISK,
  }
}

/**
 * Normalize a registry `{ servers: [...] }`. Invalid entries are dropped and
 * duplicate names keep the first entry.
 */
export function normalizeRegistry(input) {
  const registry = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const servers = Array.isArray(registry.servers) ? registry.servers : []
  const seen = new Set()
  const normalized = []
  for (const raw of servers) {
    const server = normalizeServer(raw)
    if (!server || seen.has(server.name)) continue
    seen.add(server.name)
    normalized.push(server)
  }
  const version = Number(registry.version)
  return {
    version: Number.isFinite(version) && version > 0 ? version : 1,
    servers: normalized,
  }
}

/** Glob match where `*` matches any run of characters. */
export function matchPattern(pattern, tool) {
  const value = String(pattern ?? '').trim()
  const target = String(tool ?? '').trim()
  if (!value || !target) return false
  if (value === '*') return true
  const source = value.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')
  return new RegExp(`^${source}$`).test(target)
}

/**
 * Decide whether one tool call is allowed, denied, or needs a human.
 *
 * Precedence: explicit deny, explicit allow, declared-tools check, then risk
 * (low risk is allowed; medium and above ask). An empty `tools` list means the
 * inventory is unknown, so the call asks instead of guessing.
 */
export function checkTool(registryInput, input) {
  const registry = normalizeRegistry(registryInput)
  const serverName = String(input?.server ?? '').trim()
  const tool = String(input?.tool ?? '').trim()
  if (!serverName || !tool) {
    return {
      action: 'deny',
      server: serverName,
      tool,
      risk: 'unknown',
      matched: 'input',
      reason: 'server and tool are required',
    }
  }

  const server = registry.servers.find((entry) => entry.name === serverName)
  if (!server) {
    return {
      action: 'deny',
      server: serverName,
      tool,
      risk: 'unknown',
      matched: 'server',
      reason: `server "${serverName}" is not registered`,
    }
  }

  const base = { server: serverName, tool, risk: server.risk }
  const deniedBy = server.deny.find((pattern) => matchPattern(pattern, tool))
  if (deniedBy) {
    return {
      ...base,
      action: 'deny',
      matched: `deny:${deniedBy}`,
      reason: `tool "${tool}" is denied by pattern "${deniedBy}"`,
    }
  }

  const allowedBy = server.allow.find((pattern) => matchPattern(pattern, tool))
  if (allowedBy) {
    return {
      ...base,
      action: 'allow',
      matched: `allow:${allowedBy}`,
      reason: `tool "${tool}" is explicitly allowed by pattern "${allowedBy}"`,
    }
  }

  if (server.tools.length === 0) {
    return {
      ...base,
      action: 'ask',
      matched: 'tools',
      reason: `server "${serverName}" declares no tools; confirm before calling "${tool}"`,
    }
  }

  const declaredBy = server.tools.find((pattern) => matchPattern(pattern, tool))
  if (!declaredBy) {
    return {
      ...base,
      action: 'deny',
      matched: 'tools',
      reason: `tool "${tool}" is not declared by server "${serverName}"`,
    }
  }

  if (server.risk === 'low') {
    return {
      ...base,
      action: 'allow',
      matched: `tools:${declaredBy}`,
      reason: `tool "${tool}" is declared by server "${serverName}" and its risk is low`,
    }
  }

  return {
    ...base,
    action: 'ask',
    matched: `tools:${declaredBy}`,
    reason: `tool "${tool}" is declared by server "${serverName}" but risk is ${server.risk}; confirm before calling`,
  }
}

/**
 * Add or replace one server. Returns the next registry without mutating the
 * input, plus added/updated flags and an error string for invalid entries.
 */
export function addServer(registryInput, serverInput) {
  const registry = normalizeRegistry(registryInput)
  const server = normalizeServer(serverInput)
  if (!server) {
    return {
      registry,
      added: false,
      updated: false,
      server: null,
      error: 'server must be an object with a non-empty name',
    }
  }
  if (server.transport === 'stdio' && !server.command) {
    return {
      registry,
      added: false,
      updated: false,
      server: null,
      error: `stdio server "${server.name}" requires a command`,
    }
  }
  if (server.transport === 'http' && !/^https?:\/\/\S+$/i.test(server.url)) {
    return {
      registry,
      added: false,
      updated: false,
      server: null,
      error: `http server "${server.name}" requires an http(s) url`,
    }
  }

  const servers = registry.servers.slice()
  const index = servers.findIndex((entry) => entry.name === server.name)
  const added = index === -1
  if (added) servers.push(server)
  else servers[index] = server
  return {
    registry: { version: registry.version, servers },
    added,
    updated: !added,
    server,
    error: null,
  }
}

export function auditRecord(result, extra = {}) {
  return {
    ts: new Date().toISOString(),
    action: result?.action ?? 'deny',
    server: result?.server ?? '',
    tool: result?.tool ?? '',
    risk: result?.risk ?? 'unknown',
    matched: result?.matched ?? 'none',
    reason: result?.reason ?? '',
    ...extra,
  }
}
