/**
 * Pure workspace-index logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 *
 * The caller supplies the files, so this module never walks the filesystem:
 *   index = { files: [{ path, size, tags, text }], builtAt }
 */

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function unique(values) {
  return [...new Set(values)]
}

function textList(value) {
  if (Array.isArray(value)) {
    return unique(value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean))
  }
  const single = text(value)
  return single ? [single] : []
}

function normalizeRoot(root) {
  return text(root).replace(/\\/g, '/').replace(/\/+$/, '')
}

function normalizePath(value, root) {
  let result = text(value).replace(/\\/g, '/')
  if (!result) return ''
  const cleanRoot = normalizeRoot(root)
  if (cleanRoot && result.startsWith(`${cleanRoot}/`)) {
    result = result.slice(cleanRoot.length + 1)
  }
  result = result.replace(/^\.\//, '').replace(/\/{2,}/g, '/')
  return result === '.' ? '' : result
}

function extensionOf(value) {
  const base = value.slice(value.lastIndexOf('/') + 1)
  const dot = base.lastIndexOf('.')
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : ''
}

function countOccurrences(haystack, needle) {
  if (!needle) return 0
  let count = 0
  let from = 0
  while (from <= haystack.length - needle.length) {
    const found = haystack.indexOf(needle, from)
    if (found === -1) break
    count += 1
    from = found + needle.length
  }
  return count
}

function excerptAround(body, index, length) {
  const start = Math.max(0, index - 50)
  const end = Math.min(body.length, index + length + 50)
  const snippet = body.slice(start, end).replace(/\s+/g, ' ').trim()
  return `${start > 0 ? '…' : ''}${snippet}${end < body.length ? '…' : ''}`
}

/**
 * Normalize caller-supplied files into a deterministic index. Duplicate paths
 * keep the last entry; entries without a path are dropped.
 */
export function buildIndex(root, files, options = {}) {
  const list = Array.isArray(files) ? files : []
  const byPath = new Map()
  for (const raw of list) {
    if (!isPlainObject(raw)) continue
    const filePath = normalizePath(raw.path ?? raw.file, root)
    if (!filePath) continue
    const body = typeof raw.text === 'string'
      ? raw.text
      : typeof raw.content === 'string'
        ? raw.content
        : ''
    const sizeValue = Number(raw.size ?? raw.bytes)
    const size = Number.isFinite(sizeValue) && sizeValue >= 0
      ? Math.trunc(sizeValue)
      : Buffer.byteLength(body, 'utf8')
    byPath.set(filePath, {
      path: filePath,
      size,
      tags: textList(raw.tags),
      text: body,
    })
  }
  const builtAt = text(options.builtAt) || new Date().toISOString()
  return {
    files: [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path)),
    builtAt,
  }
}

/**
 * Query an index. Filters are ANDed; `text` matches the path or body
 * case-insensitively, `tag` must match exactly, and `ext` may omit the dot.
 * Returns matches ranked by score, then path.
 */
export function queryIndex(index, query = {}) {
  const files = Array.isArray(index?.files) ? index.files.filter(isPlainObject) : []
  const needle = text(query.text).toLowerCase()
  const tag = text(query.tag).toLowerCase()
  const ext = text(query.ext).toLowerCase().replace(/^\./, '')
  const rawLimit = Number(query.limit)
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(200, Math.trunc(rawLimit))
    : 20
  const matches = []

  for (const file of files) {
    const filePath = text(file.path)
    if (!filePath) continue
    const tags = textList(file.tags)
    const body = typeof file.text === 'string' ? file.text : ''
    if (tag && !tags.some((item) => item.toLowerCase() === tag)) continue
    if (ext && extensionOf(filePath) !== ext) continue

    let score = 0
    let excerpt = ''
    if (needle) {
      const pathHits = countOccurrences(filePath.toLowerCase(), needle)
      const bodyHits = countOccurrences(body.toLowerCase(), needle)
      if (pathHits === 0 && bodyHits === 0) continue
      score = pathHits * 2 + bodyHits
      const found = body.toLowerCase().indexOf(needle)
      if (found >= 0) excerpt = excerptAround(body, found, needle.length)
    }

    const sizeValue = Number(file.size)
    matches.push({
      path: filePath,
      size: Number.isFinite(sizeValue) && sizeValue >= 0 ? Math.trunc(sizeValue) : Buffer.byteLength(body, 'utf8'),
      tags,
      score,
      excerpt,
    })
  }

  matches.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  return {
    total: matches.length,
    returned: Math.min(matches.length, limit),
    items: matches.slice(0, limit),
  }
}

/**
 * Render a Markdown overview: file count, total size, extension counts, and
 * tag counts.
 */
export function summarizeIndex(index) {
  const files = Array.isArray(index?.files) ? index.files.filter(isPlainObject) : []
  const builtAt = text(index?.builtAt) || '(unknown)'
  const totalBytes = files.reduce((sum, file) => {
    const size = Number(file.size)
    return sum + (Number.isFinite(size) && size > 0 ? Math.trunc(size) : 0)
  }, 0)
  const byExtension = new Map()
  const byTag = new Map()
  for (const file of files) {
    const extension = extensionOf(text(file.path)) || '(none)'
    byExtension.set(extension, (byExtension.get(extension) ?? 0) + 1)
    for (const tag of textList(file.tags)) byTag.set(tag, (byTag.get(tag) ?? 0) + 1)
  }
  const ranked = (map) => [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => `- ${name}: ${count}`)
    .join('\n')

  const lines = [
    '# Workspace index',
    '',
    `- **Built:** ${builtAt}`,
    `- **Files:** ${files.length}`,
    `- **Total size:** ${totalBytes} bytes`,
    '',
  ]
  if (files.length === 0) {
    lines.push('_No files indexed._', '')
    return lines.join('\n')
  }
  lines.push('## Extensions', '', byExtension.size > 0 ? ranked(byExtension) : '_No extensions._', '')
  lines.push('## Tags', '', byTag.size > 0 ? ranked(byTag) : '_No tags._', '')
  return lines.join('\n')
}
