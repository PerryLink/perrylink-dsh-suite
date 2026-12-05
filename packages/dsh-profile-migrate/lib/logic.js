/**
 * Pure profile export/import logic. No DSH imports, so `node --test` can run
 * it without an installed Harness.
 *
 * A profile export has exactly three top-level fields:
 *   { version, plugins: [{ name, version, enabled, config }], settings }
 */

const PROFILE_VERSION = 1

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function clone(value) {
  if (value === undefined) return undefined
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value))
}

function positiveInteger(value, fallback) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : fallback
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map((item) => canonical(item)).join(',')}]`
  if (isPlainObject(value)) {
    const keys = Object.keys(value).sort()
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value) ?? String(value)
}

function normalizePlugin(raw) {
  if (!isPlainObject(raw)) return null
  const name = text(raw.name) || text(raw.id)
  if (!name) return null
  return {
    name,
    version: text(raw.version),
    enabled: raw.enabled !== false,
    config: isPlainObject(raw.config) ? clone(raw.config) : {},
  }
}

/**
 * Normalize an array shorthand, `{ plugins, settings }`, and defensively drop
 * nameless entries. A later entry with the same name wins, keeping the first
 * position so the export stays stable.
 */
export function exportProfile(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.plugins)
      ? input.plugins
      : []
  const byName = new Map()
  for (const raw of source) {
    const plugin = normalizePlugin(raw)
    if (plugin) byName.set(plugin.name, plugin)
  }
  const settings = isPlainObject(input) && isPlainObject(input.settings)
    ? clone(input.settings)
    : {}
  return {
    version: positiveInteger(isPlainObject(input) ? input.version : undefined, PROFILE_VERSION),
    plugins: [...byName.values()],
    settings,
  }
}

/**
 * Structural validation for an exported profile. Expected bad data is
 * reported as `{ path, message }` entries instead of throwing.
 */
export function validateProfile(input) {
  const errors = []
  const push = (path, message) => errors.push({ path, message })

  if (!isPlainObject(input)) {
    push('', 'profile must be an object')
    return { ok: false, errors, normalized: null }
  }
  if (!Number.isInteger(input.version) || input.version <= 0) {
    push('version', 'version must be a positive integer')
  }
  if (!Array.isArray(input.plugins)) {
    push('plugins', 'plugins must be an array')
  } else {
    const seen = new Set()
    input.plugins.forEach((plugin, index) => {
      const path = `plugins[${index}]`
      if (!isPlainObject(plugin)) {
        push(path, 'plugin must be an object')
        return
      }
      const name = text(plugin.name)
      if (!name) push(`${path}.name`, 'name must be a non-empty string')
      else if (seen.has(name)) push(`${path}.name`, `duplicate plugin name: ${name}`)
      else seen.add(name)
      if (!text(plugin.version)) push(`${path}.version`, 'version must be a non-empty string')
      if (plugin.enabled !== undefined && typeof plugin.enabled !== 'boolean') {
        push(`${path}.enabled`, 'enabled must be a boolean')
      }
      if (plugin.config !== undefined && !isPlainObject(plugin.config)) {
        push(`${path}.config`, 'config must be an object')
      }
    })
  }
  if (input.settings !== undefined && !isPlainObject(input.settings)) {
    push('settings', 'settings must be an object')
  }

  const ok = errors.length === 0
  return { ok, errors, normalized: ok ? exportProfile(input) : null }
}

/**
 * Plan an import without touching either profile. Buckets are disjoint:
 * - added: only in the export
 * - removed: only in the current profile
 * - changed: same version, but enabled/config differs
 * - conflict: same name with two known, different versions (needs a human)
 */
export function importPlan(exported, current) {
  const next = exportProfile(exported)
  const base = exportProfile(current)
  const baseByName = new Map(base.plugins.map((plugin) => [plugin.name, plugin]))
  const nextNames = new Set(next.plugins.map((plugin) => plugin.name))
  const added = []
  const changed = []
  const conflict = []
  const unchanged = []

  for (const plugin of next.plugins) {
    const existing = baseByName.get(plugin.name)
    if (!existing) {
      added.push(clone(plugin))
      continue
    }
    if (plugin.version && existing.version && plugin.version !== existing.version) {
      conflict.push({
        name: plugin.name,
        currentVersion: existing.version,
        importVersion: plugin.version,
      })
      continue
    }
    const changes = []
    if (existing.enabled !== plugin.enabled) changes.push('enabled')
    if (canonical(existing.config) !== canonical(plugin.config)) changes.push('config')
    if (changes.length > 0) {
      changed.push({
        name: plugin.name,
        changes,
        from: clone(existing),
        to: clone(plugin),
      })
    } else {
      unchanged.push(plugin.name)
    }
  }

  const removed = base.plugins
    .filter((plugin) => !nextNames.has(plugin.name))
    .map((plugin) => clone(plugin))
  const settingsChanged = canonical(base.settings) !== canonical(next.settings)

  return {
    added,
    removed,
    changed,
    conflict,
    unchanged,
    settings: {
      changed: settingsChanged,
      from: clone(base.settings),
      to: clone(next.settings),
    },
    summary: {
      added: added.length,
      removed: removed.length,
      changed: changed.length,
      conflict: conflict.length,
      unchanged: unchanged.length,
    },
  }
}

/**
 * Apply a plan to a current profile. Conflicts are deliberately kept at the
 * current version; only added, removed, changed, and settings are applied.
 */
export function applyPlan(current, plan) {
  const base = exportProfile(current)
  const changedTo = new Map((plan?.changed ?? []).map((entry) => [entry.name, entry.to]))
  const removed = new Set((plan?.removed ?? []).map((plugin) => plugin.name))
  const conflicts = new Set((plan?.conflict ?? []).map((entry) => entry.name))
  const plugins = []

  for (const plugin of base.plugins) {
    if (removed.has(plugin.name)) continue
    if (conflicts.has(plugin.name)) {
      plugins.push(clone(plugin))
      continue
    }
    plugins.push(clone(changedTo.get(plugin.name) ?? plugin))
  }
  for (const plugin of plan?.added ?? []) plugins.push(clone(plugin))

  return {
    version: base.version,
    plugins,
    settings: plan?.settings?.changed ? clone(plan.settings.to) : clone(base.settings),
  }
}
