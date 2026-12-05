/**
 * Pure advisory matching for dsh-vuln-scan. No DSH imports and no file or
 * network access, so `node --test` can run it without an installed Harness.
 */

export const SEVERITIES = Object.freeze(['critical', 'high', 'medium', 'low', 'unknown'])

const SEVERITY_RANK = Object.freeze({
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  unknown: 0,
})

export function normalizeSeverity(value) {
  const text = String(value ?? '').trim().toLowerCase()
  return SEVERITIES.includes(text) ? text : 'unknown'
}

function versionParts(value) {
  return String(value ?? '')
    .trim()
    .replace(/^[vV]/, '')
    .split('.')
    .map((part) => {
      const match = /^(\d+)/.exec(part)
      return match ? Number(match[1]) : part.toLowerCase()
    })
}

/**
 * Compares dotted versions numerically where possible, so 1.10.0 sorts above
 * 1.9.9. Missing segments count as zero and non-numeric segments compare as
 * strings; malformed input never throws.
 */
export function compareVersions(left, right) {
  const a = versionParts(left)
  const b = versionParts(right)
  const length = Math.max(a.length, b.length)
  for (let index = 0; index < length; index += 1) {
    const x = a[index] ?? 0
    const y = b[index] ?? 0
    if (typeof x === 'number' && typeof y === 'number') {
      if (x !== y) return x < y ? -1 : 1
    } else {
      const xs = String(x)
      const ys = String(y)
      if (xs !== ys) return xs < ys ? -1 : 1
    }
  }
  return 0
}

/**
 * Supported affected specs: `*`, exact version, `<=`, `>=`, `<`, `>` and `=`.
 * Anything more complex is not guessed at: it only matches an exact string.
 */
export function matchesAffected(version, affected) {
  const spec = String(affected ?? '*').trim()
  if (!spec || spec === '*') return true
  const value = String(version ?? '').trim()
  if (!value) return false

  const compareBound = (bound, predicate) => {
    const target = String(bound ?? '').trim()
    return target ? predicate(compareVersions(value, target)) : false
  }

  if (spec.startsWith('<=')) return compareBound(spec.slice(2), (result) => result <= 0)
  if (spec.startsWith('>=')) return compareBound(spec.slice(2), (result) => result >= 0)
  if (spec.startsWith('<')) return compareBound(spec.slice(1), (result) => result < 0)
  if (spec.startsWith('>')) return compareBound(spec.slice(1), (result) => result > 0)
  if (spec.startsWith('=')) return compareBound(spec.slice(1), (result) => result === 0)
  return compareVersions(value, spec) === 0
}

export function normalizeAdvisories(db) {
  const source = Array.isArray(db) ? db : Array.isArray(db?.advisories) ? db.advisories : []
  const advisories = []
  source.forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return
    const packageName = String(item.package ?? item.name ?? '').trim()
    if (!packageName) return
    advisories.push({
      id: String(item.id ?? `ADV-${index + 1}`),
      package: packageName,
      affected: String(item.affected ?? '*').trim() || '*',
      severity: normalizeSeverity(item.severity),
      title: String(item.title ?? '').trim(),
      url: String(item.url ?? '').trim(),
    })
  })
  return advisories
}

export function parseDependency(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return null
  const at = raw.lastIndexOf('@')
  if (at > 0) return { name: raw.slice(0, at).trim(), version: raw.slice(at + 1).trim() }
  return { name: raw, version: '' }
}

function dependencyFromObject(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return []
  const name = String(item.name ?? item.package ?? '').trim()
  if (!name) return []
  return [{ name, version: String(item.version ?? item.range ?? '').trim() }]
}

/**
 * Accepts an array of `{ name, version }`, `name@version` strings, a
 * package.json-shaped object (`dependencies`, `devDependencies`,
 * `optionalDependencies`), a plain name-to-version map, or `{ deps: [] }`.
 */
export function normalizeDependencies(input) {
  if (Array.isArray(input)) {
    const dependencies = []
    for (const item of input) {
      if (typeof item === 'string') {
        const dependency = parseDependency(item)
        if (dependency?.name) dependencies.push(dependency)
      } else {
        dependencies.push(...dependencyFromObject(item))
      }
    }
    return dependencies
  }
  if (!input || typeof input !== 'object') return []
  if (Array.isArray(input.deps)) return normalizeDependencies(input.deps)

  const single = dependencyFromObject(input)
  if (single.length > 0) return single

  const maps = [input.dependencies, input.devDependencies, input.optionalDependencies]
    .filter((map) => map && typeof map === 'object' && !Array.isArray(map))
  if (maps.length > 0) {
    const dependencies = []
    for (const map of maps) {
      for (const [name, version] of Object.entries(map)) {
        dependencies.push({ name: String(name).trim(), version: String(version ?? '').trim() })
      }
    }
    return dependencies.filter((dependency) => dependency.name)
  }

  const reserved = new Set(['name', 'package', 'version', 'range'])
  return Object.entries(input)
    .filter(([name, version]) => !reserved.has(name) && typeof version === 'string')
    .map(([name, version]) => ({ name, version: version.trim() }))
}

export function scanDependencies(deps, db) {
  const dependencies = normalizeDependencies(deps)
  const advisories = normalizeAdvisories(db)
  const findings = []

  for (const dependency of dependencies) {
    for (const advisory of advisories) {
      if (advisory.package.toLowerCase() !== dependency.name.toLowerCase()) continue
      if (!matchesAffected(dependency.version, advisory.affected)) continue
      findings.push({
        id: advisory.id,
        package: dependency.name,
        version: dependency.version,
        affected: advisory.affected,
        severity: advisory.severity,
        title: advisory.title,
        url: advisory.url,
      })
    }
  }

  findings.sort((a, b) => (
    SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]
    || a.package.localeCompare(b.package)
    || a.id.localeCompare(b.id)
  ))

  return {
    dependencies: dependencies.length,
    advisories: advisories.length,
    vulnerable: findings.length,
    findings,
  }
}

export function summarize(findings) {
  const list = Array.isArray(findings)
    ? findings.filter((finding) => finding && typeof finding === 'object')
    : []
  const bySeverity = { critical: 0, high: 0, medium: 0, low: 0, unknown: 0 }
  const byPackage = new Map()
  let highest = 'none'
  let highestRank = -1

  for (const finding of list) {
    const severity = normalizeSeverity(finding.severity)
    bySeverity[severity] += 1
    if (SEVERITY_RANK[severity] > highestRank) {
      highestRank = SEVERITY_RANK[severity]
      highest = severity
    }
    const packageName = String(finding.package ?? '(unknown)')
    byPackage.set(packageName, (byPackage.get(packageName) ?? 0) + 1)
  }

  return {
    total: list.length,
    bySeverity,
    highest,
    topPackages: [...byPackage.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([packageName, count]) => ({ package: packageName, count })),
  }
}
