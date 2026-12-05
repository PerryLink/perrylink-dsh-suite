/**
 * Pure plugin SBOM generation and verification. No DSH imports and no
 * filesystem access: callers pass package.json data and file contents (or
 * precomputed hashes), so identical inputs always produce identical output.
 */

import crypto from 'node:crypto'

export const BOM_FORMAT = 'DSH-Plugin-SBOM'
export const SPEC_VERSION = '1.0'
export const NOASSERTION = 'NOASSERTION'

const HEX64 = /^[a-f0-9]{64}$/

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0
}

export function sha256(value) {
  const data = Buffer.isBuffer(value) || value instanceof Uint8Array ? value : String(value ?? '')
  return crypto.createHash('sha256').update(data).digest('hex')
}

function parseObject(input) {
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input)
      return isPlainObject(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }
  return isPlainObject(input) ? input : {}
}

function normalizeLicense(pkg) {
  if (typeof pkg.license === 'string' && pkg.license.trim()) return pkg.license.trim()
  if (isPlainObject(pkg.license)) {
    const type = text(pkg.license.type)
    if (type) return type
  }
  if (Array.isArray(pkg.licenses)) {
    const parts = pkg.licenses
      .map((item) => (typeof item === 'string' ? item.trim() : text(item?.type)))
      .filter(Boolean)
    if (parts.length > 0) return [...new Set(parts)].join(' OR ')
  }
  return NOASSERTION
}

function normalizePackage(pkg) {
  return {
    name: text(pkg.name) || 'unknown-plugin',
    version: text(pkg.version) || '0.0.0',
    license: normalizeLicense(pkg),
    description: text(pkg.description),
  }
}

function collectDependencies(pkg) {
  const scopes = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']
  const dependencies = []
  for (const scope of scopes) {
    if (!isPlainObject(pkg[scope])) continue
    for (const name of Object.keys(pkg[scope]).sort(compareText)) {
      dependencies.push({
        name,
        version: text(pkg[scope][name]) || '*',
        scope,
      })
    }
  }
  return dependencies.sort((left, right) => compareText(left.name, right.name) || compareText(left.scope, right.scope))
}

/** Normalize separators and leading `./`; component names are not resolved. */
export function normalizePath(value) {
  let name = text(value).replace(/\\/g, '/')
  while (name.startsWith('./')) name = name.slice(2)
  return name.replace(/\/{2,}/g, '/')
}

function normalizeHash(value) {
  const hash = text(value).toLowerCase()
  return HEX64.test(hash) ? hash : ''
}

function normalizeFileEntries(files) {
  const entries = []

  const add = (pathValue, contentValue, hashValue, sizeValue) => {
    const name = normalizePath(pathValue)
    if (!name) return
    let hash = normalizeHash(hashValue)
    let size = Number.isInteger(sizeValue) && sizeValue >= 0 ? sizeValue : 0
    if (typeof contentValue === 'string' || Buffer.isBuffer(contentValue) || contentValue instanceof Uint8Array) {
      hash = sha256(contentValue)
      size = Buffer.byteLength(contentValue)
    }
    if (!hash) return
    entries.push({ name, hash, size })
  }

  if (Array.isArray(files)) {
    for (const item of files) {
      if (!isPlainObject(item)) continue
      add(
        item.path ?? item.name ?? item.file,
        item.content ?? item.text ?? item.data,
        item.hash ?? item.sha256,
        item.size,
      )
    }
  } else if (isPlainObject(files)) {
    for (const [key, value] of Object.entries(files)) {
      if (isPlainObject(value)) {
        add(key, value.content ?? value.text ?? value.data, value.hash ?? value.sha256, value.size)
      } else {
        add(key, value)
      }
    }
  }

  const byName = new Map()
  for (const entry of entries) byName.set(entry.name, entry)
  return [...byName.values()].sort((left, right) => compareText(left.name, right.name))
}

export function computeRootHash(components) {
  const list = Array.isArray(components) ? components : []
  return sha256(list.map((component) => `${component.name}\0${component.hash}`).join('\n'))
}

/**
 * Build a deterministic file-level SBOM for one plugin. `files` accepts
 * `{ path, content | hash, size? }` entries, a path→content map, or a mixture;
 * declared dependencies are listed in metadata but are not resolved.
 */
export function generateSbom(packageJson, files) {
  const pkg = parseObject(packageJson)
  const meta = normalizePackage(pkg)
  const components = normalizeFileEntries(files).map((file) => ({
    name: file.name,
    version: meta.version,
    license: meta.license,
    hash: file.hash,
    size: file.size,
  }))

  return {
    bomFormat: BOM_FORMAT,
    specVersion: SPEC_VERSION,
    metadata: {
      name: meta.name,
      version: meta.version,
      license: meta.license,
      description: meta.description,
      componentCount: components.length,
      rootHash: computeRootHash(components),
      dependencies: collectDependencies(pkg),
    },
    components,
  }
}

function componentMap(components) {
  const map = new Map()
  if (!Array.isArray(components)) return map
  for (const component of components) {
    if (!isPlainObject(component)) continue
    const name = normalizePath(component.name ?? component.path ?? component.file)
    const hash = normalizeHash(component.hash ?? component.sha256)
    if (!name || !hash) continue
    map.set(name, hash)
  }
  return map
}

function fileMap(files) {
  return new Map(normalizeFileEntries(files).map((file) => [file.name, file.hash]))
}

function actualMap(actual) {
  if (Array.isArray(actual)) return { valid: true, map: fileMap(actual), error: '' }
  if (!isPlainObject(actual)) {
    return { valid: false, map: new Map(), error: 'actual must be files, a file map, or an SBOM' }
  }
  if (Array.isArray(actual.components)) {
    return { valid: true, map: componentMap(actual.components), error: '' }
  }
  if (actual.files !== undefined) {
    return { valid: true, map: fileMap(actual.files), error: '' }
  }
  return { valid: true, map: fileMap(actual), error: '' }
}

/**
 * Compare an SBOM with actual files or another SBOM. Returns component names
 * in `missing` and `extra`, plus `{ name, expected, actual }` records for
 * hash changes. Comparison is by component name and sha256 only.
 */
export function verifySbom(sbomInput, actual) {
  const failure = (error) => ({
    verified: false,
    valid: false,
    error,
    missing: [],
    changed: [],
    extra: [],
    checked: 0,
    name: '',
    version: '',
  })

  let sbom = sbomInput
  if (typeof sbom === 'string') {
    try {
      sbom = JSON.parse(sbom)
    } catch {
      return failure('sbom is not valid JSON')
    }
  }
  if (Array.isArray(sbom)) sbom = { components: sbom, metadata: {} }
  if (!isPlainObject(sbom) || !Array.isArray(sbom.components)) {
    return failure('sbom.components must be an array')
  }

  const expected = componentMap(sbom.components)
  const invalidComponents = sbom.components.length - expected.size
  const actualResult = actualMap(actual)
  const actualHashes = actualResult.map

  const missing = []
  const changed = []
  const extra = []
  for (const [name, hash] of expected) {
    if (!actualHashes.has(name)) {
      missing.push(name)
    } else if (actualHashes.get(name) !== hash) {
      changed.push({ name, expected: hash, actual: actualHashes.get(name) })
    }
  }
  for (const name of actualHashes.keys()) {
    if (!expected.has(name)) extra.push(name)
  }

  missing.sort(compareText)
  extra.sort(compareText)
  changed.sort((left, right) => compareText(left.name, right.name))

  const metadata = isPlainObject(sbom.metadata) ? sbom.metadata : {}
  const errors = []
  if (invalidComponents > 0) errors.push(`${invalidComponents} malformed component(s) ignored`)
  if (!actualResult.valid) errors.push(actualResult.error)

  return {
    verified:
      invalidComponents === 0
      && actualResult.valid
      && missing.length === 0
      && changed.length === 0
      && extra.length === 0,
    valid: invalidComponents === 0,
    error: errors.join('; '),
    missing,
    changed,
    extra,
    checked: expected.size,
    name: text(metadata.name),
    version: text(metadata.version),
  }
}
