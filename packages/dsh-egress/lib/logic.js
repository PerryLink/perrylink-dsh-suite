/**
 * Pure egress policy logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 */

export const DEFAULT_POLICY = Object.freeze({
  version: 1,
  default: 'deny',
  rules: [],
})

export function normalizePolicy(input) {
  const policy = input && typeof input === 'object' ? input : {}
  const rules = Array.isArray(policy.rules) ? policy.rules : []
  return {
    version: Number(policy.version ?? 1),
    default: ['allow', 'deny', 'ask'].includes(policy.default) ? policy.default : 'deny',
    rules: rules
      .filter((rule) => rule && typeof rule === 'object')
      .map((rule, index) => ({
        id: String(rule.id ?? `rule-${index + 1}`),
        action: ['allow', 'deny', 'ask'].includes(rule.action) ? rule.action : 'deny',
        domains: Array.isArray(rule.domains) ? rule.domains.map(String) : ['*'],
        methods: Array.isArray(rule.methods) ? rule.methods.map((m) => String(m).toUpperCase()) : ['*'],
        schemes: Array.isArray(rule.schemes) ? rule.schemes.map((s) => String(s).toLowerCase()) : ['https', 'http'],
        ports: Array.isArray(rule.ports) ? rule.ports.map(Number).filter(Number.isFinite) : [],
        pathPrefix: typeof rule.pathPrefix === 'string' ? rule.pathPrefix : '',
        reason: typeof rule.reason === 'string' ? rule.reason : '',
      })),
  }
}

export function parseTarget(input) {
  const raw = typeof input === 'string' ? input : input?.url
  if (!raw) throw new Error('egress target requires a url')
  const url = new URL(String(raw))
  return {
    url: url.toString(),
    method: String(input?.method ?? 'GET').toUpperCase(),
    scheme: url.protocol.replace(':', '').toLowerCase(),
    host: url.hostname.toLowerCase(),
    port: url.port ? Number(url.port) : url.protocol === 'https:' ? 443 : 80,
    path: url.pathname || '/',
  }
}

export function domainMatches(pattern, host) {
  const value = String(pattern ?? '').trim().toLowerCase()
  if (!value) return false
  if (value === '*') return true
  if (value.startsWith('*.')) {
    const suffix = value.slice(1)
    return host === value.slice(2) || host.endsWith(suffix)
  }
  return host === value
}

export function ruleMatches(rule, target) {
  if (!rule.methods.includes('*') && !rule.methods.includes(target.method)) return false
  if (!rule.schemes.includes(target.scheme)) return false
  if (rule.ports.length > 0 && !rule.ports.includes(target.port)) return false
  if (rule.pathPrefix && !target.path.startsWith(rule.pathPrefix)) return false
  return rule.domains.some((domain) => domainMatches(domain, target.host))
}

/**
 * Deny wins over ask, ask wins over allow; the policy default applies when no
 * rule matches.
 */
export function evaluate(input, policyInput) {
  const policy = normalizePolicy(policyInput)
  const target = parseTarget(input)
  const matches = policy.rules.filter((rule) => ruleMatches(rule, target))
  const order = { deny: 3, ask: 2, allow: 1 }
  const winning = matches
    .slice()
    .sort((a, b) => (order[b.action] ?? 0) - (order[a.action] ?? 0))[0]
  const action = winning ? winning.action : policy.default
  return {
    action,
    target,
    matchedRules: matches.map((rule) => ({
      id: rule.id,
      action: rule.action,
      reason: rule.reason,
    })),
    policyDefault: policy.default,
  }
}

export function auditRecord(result, extra = {}) {
  return {
    ts: new Date().toISOString(),
    action: result.action,
    url: result.target.url,
    method: result.target.method,
    host: result.target.host,
    port: result.target.port,
    path: result.target.path,
    matchedRules: result.matchedRules.map((rule) => rule.id),
    ...extra,
  }
}

export function summarizeAudit(records) {
  const byAction = { allow: 0, deny: 0, ask: 0, other: 0 }
  const byHost = new Map()
  const byMethod = new Map()
  let malformed = 0
  for (const record of records) {
    if (record?.malformed) {
      malformed += 1
      continue
    }
    const action = record?.action
    if (action === 'allow' || action === 'deny' || action === 'ask') byAction[action] += 1
    else byAction.other += 1
    const host = String(record?.host ?? '(unknown)')
    byHost.set(host, (byHost.get(host) ?? 0) + 1)
    const method = String(record?.method ?? '(unknown)')
    byMethod.set(method, (byMethod.get(method) ?? 0) + 1)
  }
  return {
    total: records.length,
    malformed,
    byAction,
    topHosts: [...byHost.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([host, count]) => ({ host, count })),
    byMethod: [...byMethod.entries()].sort((a, b) => b[1] - a[1]).map(([method, count]) => ({ method, count })),
    recent: records.filter((record) => !record?.malformed).slice(-10),
  }
}
