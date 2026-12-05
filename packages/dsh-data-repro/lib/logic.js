/**
 * Pure reproducibility-manifest logic. No DSH imports, no filesystem access,
 * no clock. Hashing is injected through the `hash` option so tests can run
 * without an installed Harness.
 */

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function comparePaths(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

export function normalizePath(value) {
  if (typeof value !== 'string') return ''
  let result = value.trim().replace(/\\/g, '/')
  while (result.startsWith('./')) result = result.slice(2)
  result = result.replace(/\/{2,}/g, '/')
  if (result.length > 1) result = result.replace(/\/+$/, '')
  return result
}

function normalizeSha(value) {
  if (typeof value !== 'string') return undefined
  const sha = value.trim().toLowerCase()
  return sha === '' ? undefined : sha
}

function normalizeCommands(commands) {
  if (!Array.isArray(commands)) return []
  return commands
    .filter((command) => typeof command === 'string')
    .map((command) => command.trim())
    .filter(Boolean)
}

function normalizeEnv(env) {
  if (!isObject(env)) return {}
  const normalized = {}
  for (const [key, value] of Object.entries(env)) {
    const name = String(key).trim()
    if (!name) continue
    if (value === null || value === undefined) normalized[name] = null
    else if (['string', 'number', 'boolean'].includes(typeof value)) normalized[name] = value
    else normalized[name] = JSON.stringify(value)
  }
  return normalized
}

function normalizeFile(file, hash) {
  if (typeof file === 'string') {
    const path = normalizePath(file)
    return path ? { path } : null
  }
  if (!isObject(file)) return null
  const path = normalizePath(file.path)
  if (!path) return null
  let sha = normalizeSha(file.sha256)
  if (!sha && typeof hash === 'function' && Object.hasOwn(file, 'content')) {
    try {
      sha = normalizeSha(hash(file.content))
    } catch {
      sha = undefined
    }
  }
  return sha ? { path, sha256: sha } : { path }
}

/**
 * Build a manifest from file entries. An entry is a path string, or an object
 * with `path` plus either `sha256` (kept as-is) or `content` (hashed with the
 * injected `hash` function). Paths are normalized, sorted, and de-duplicated.
 */
export function buildManifest(files, options = {}) {
  const opts = isObject(options) ? options : {}
  const hash = typeof opts.hash === 'function' ? opts.hash : undefined
  const byPath = new Map()
  if (Array.isArray(files)) {
    for (const file of files) {
      const entry = normalizeFile(file, hash)
      if (!entry) continue
      byPath.set(entry.path, entry)
    }
  }
  return {
    files: [...byPath.values()].sort((a, b) => comparePaths(a.path, b.path)),
    env: normalizeEnv(opts.env),
    commands: normalizeCommands(opts.commands),
  }
}

/**
 * Normalize a stored manifest. Content is never hashed here: only an explicit
 * `sha256` survives, because checkManifest compares stored hashes to actual
 * hashes computed by the caller.
 */
export function normalizeManifest(input) {
  const manifest = isObject(input) ? input : {}
  const byPath = new Map()
  if (Array.isArray(manifest.files)) {
    for (const file of manifest.files) {
      const entry = normalizeFile(file)
      if (!entry) continue
      byPath.set(entry.path, entry)
    }
  }
  return {
    files: [...byPath.values()].sort((a, b) => comparePaths(a.path, b.path)),
    env: normalizeEnv(manifest.env),
    commands: normalizeCommands(manifest.commands),
  }
}

/**
 * Compare an expected manifest with actual files. Returns three lists:
 * `missing` (in the manifest, absent on disk), `changed` (hash differs), and
 * `extra` (on disk, absent from the manifest). When either side has no hash,
 * presence alone is checked. `ok` is strict: all three lists must be empty.
 */
export function checkManifest(manifestInput, actualInput, options = {}) {
  let actual = actualInput
  let opts = isObject(options) ? options : {}
  if (!Array.isArray(actual) && isObject(actual)) {
    opts = { ...opts, ...actual }
    actual = Array.isArray(actual.files) ? actual.files : []
  }
  const hash = typeof opts.hash === 'function' ? opts.hash : undefined
  const expected = normalizeManifest(manifestInput)
  const expectedByPath = new Map(expected.files.map((file) => [file.path, file]))
  const actualByPath = new Map()
  if (Array.isArray(actual)) {
    for (const file of actual) {
      const entry = normalizeFile(file, hash)
      if (!entry) continue
      actualByPath.set(entry.path, entry)
    }
  }

  const missing = []
  const changed = []
  for (const file of expected.files) {
    const seen = actualByPath.get(file.path)
    if (!seen) {
      missing.push(file.path)
      continue
    }
    if (file.sha256 && seen.sha256 && file.sha256 !== seen.sha256) {
      changed.push({ path: file.path, expected: file.sha256, actual: seen.sha256 })
    }
  }
  const extra = [...actualByPath.keys()]
    .filter((path) => !expectedByPath.has(path))
    .sort(comparePaths)

  return {
    ok: missing.length === 0 && changed.length === 0 && extra.length === 0,
    missing,
    changed,
    extra,
    expected: expected.files.length,
    actual: actualByPath.size,
  }
}

function mdCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

function mdCode(value) {
  return `\`${String(value).replace(/`/g, "'")}\``
}

/** Render a manifest as a self-contained Markdown report. */
export function toMarkdown(input) {
  const manifest = normalizeManifest(input)
  const envKeys = Object.keys(manifest.env).sort(comparePaths)
  const lines = [
    '# Reproducibility manifest',
    '',
    `- Files: ${manifest.files.length}`,
    `- Environment keys: ${envKeys.length}`,
    `- Commands: ${manifest.commands.length}`,
    '',
    '## Environment',
    '',
  ]
  if (envKeys.length === 0) {
    lines.push('_No environment recorded._')
  } else {
    lines.push('| Key | Value |', '| --- | --- |')
    for (const key of envKeys) lines.push(`| ${mdCell(key)} | ${mdCell(manifest.env[key])} |`)
  }
  lines.push('', '## Commands', '')
  if (manifest.commands.length === 0) {
    lines.push('_No commands recorded._')
  } else {
    manifest.commands.forEach((command, index) => lines.push(`${index + 1}. ${mdCode(command)}`))
  }
  lines.push('', '## Files', '')
  if (manifest.files.length === 0) {
    lines.push('_No files recorded._')
  } else {
    lines.push('| Path | SHA-256 |', '| --- | --- |')
    for (const file of manifest.files) {
      lines.push(`| ${mdCell(file.path)} | ${file.sha256 ? mdCode(file.sha256) : '_not hashed_'} |`)
    }
  }
  return `${lines.join('\n')}\n`
}
