/**
 * Pure local sanctions-list screening logic. No DSH imports.
 *
 * A list is `{ entries: [{ id, name, aliases, country, list }] }`. Names are
 * Unicode-normalised, case-folded, stripped of punctuation, and compared as
 * token sets. Matching is lexical and intentionally over-inclusive: every hit
 * is a prompt for human review.
 */

const TOKEN_EQUIVALENTS = new Map([
  ['corp', 'corporation'],
  ['co', 'company'],
  ['inc', 'incorporated'],
  ['ltd', 'limited'],
  ['intl', 'international'],
  ['dept', 'department'],
  ['univ', 'university'],
  ['ooo', 'llc'],
  ['oao', 'jsc'],
  ['zao', 'jsc'],
  ['pjsc', 'jsc'],
])

const MATCH_BANDS = { high: 90, medium: 75 }

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function asString(value) {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return ''
}

/**
 * Case-fold, remove diacritics and punctuation, and collapse CJK spacing.
 */
export function normalizeName(value) {
  let text = asString(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  text = text.replace(/['’`]/g, '')
  text = text.replace(/(\p{Script=Han})[\s·•・]+(?=\p{Script=Han})/gu, '$1')
  const tokens = text.match(/[\p{L}\p{N}]+/gu) ?? []
  return tokens.join(' ')
}

function matchTokens(normalized) {
  return normalized
    .split(' ')
    .filter(Boolean)
    .map((token) => TOKEN_EQUIVALENTS.get(token) ?? token)
}

function scoreBand(score) {
  if (score >= MATCH_BANDS.high) return 'high'
  if (score >= MATCH_BANDS.medium) return 'medium'
  return 'low'
}

/**
 * Compare two names and return `{ score, matchType }`. Scores: exact 100,
 * normalized/reordered 95, subset 70–88, single-token subset 62, partial
 * overlap 70–90, weak < 25. Empty input scores 0.
 */
export function nameSimilarity(left, right) {
  const a = normalizeName(left)
  const b = normalizeName(right)
  if (!a || !b) return { score: 0, matchType: 'none' }
  if (a === b) return { score: 100, matchType: 'exact' }

  const tokensA = matchTokens(a)
  const tokensB = matchTokens(b)
  if (tokensA.length === 0 || tokensB.length === 0) return { score: 0, matchType: 'none' }
  if (tokensA.join(' ') === tokensB.join(' ')) return { score: 95, matchType: 'normalized' }

  const setA = new Set(tokensA)
  const setB = new Set(tokensB)
  if (setA.size === setB.size && [...setA].every((token) => setB.has(token))) {
    return { score: 95, matchType: 'reordered' }
  }

  const onlyA = [...setA].filter((token) => !setB.has(token))
  const onlyB = [...setB].filter((token) => !setA.has(token))
  const intersection = [...setA].filter((token) => setB.has(token))

  if (intersection.length === 0) return { score: 0, matchType: 'none' }

  if (onlyB.length === 0) {
    if (setB.size === 1) return { score: 62, matchType: 'single-token-subset' }
    return { score: Math.max(70, 95 - onlyA.length * 7), matchType: 'candidate-subset' }
  }
  if (onlyA.length === 0) {
    if (setA.size === 1) return { score: 62, matchType: 'single-token-subset' }
    return { score: Math.max(70, 95 - onlyB.length * 7), matchType: 'query-subset' }
  }

  const union = new Set([...setA, ...setB])
  const jaccard = intersection.length / union.size
  if (intersection.length >= 2 && jaccard >= 0.5) {
    return { score: Math.round(50 + 40 * jaccard), matchType: 'overlap' }
  }
  return { score: Math.round(45 * jaccard), matchType: 'weak' }
}

function normalizeAliases(value) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[;；|\n]/)
      : value === undefined || value === null
        ? []
        : [value]
  const seen = new Set()
  const aliases = []
  for (const item of raw) {
    const alias = asString(item)
    if (!alias) continue
    const key = normalizeName(alias)
    if (!key || seen.has(key)) continue
    seen.add(key)
    aliases.push(alias)
  }
  return aliases
}

/**
 * Normalize a list object or entry array. Unknown fields are dropped and
 * malformed entries are counted instead of throwing.
 */
export function normalizeList(input) {
  const source = Array.isArray(input)
    ? input
    : isPlainObject(input) && Array.isArray(input.entries)
      ? input.entries
      : []
  const entries = []
  let malformed = 0
  source.forEach((raw, index) => {
    if (!isPlainObject(raw)) {
      malformed += 1
      return
    }
    const name = asString(raw.name ?? raw.fullName ?? raw.caption)
    if (!name) {
      malformed += 1
      return
    }
    const nameKey = normalizeName(name)
    const aliases = normalizeAliases(raw.aliases ?? raw.alias ?? raw.aka ?? raw.alsoKnownAs)
      .filter((alias) => normalizeName(alias) !== nameKey)
    entries.push({
      id: asString(raw.id) || `entry-${index + 1}`,
      name,
      aliases,
      country: asString(raw.country ?? raw.countries),
      list: asString(raw.list ?? raw.source ?? raw.program) || 'local',
    })
  })
  return { entries, malformed, total: source.length }
}

export function normalizeEntries(input) {
  return normalizeList(input).entries
}

function normalizeNamesInput(names) {
  if (Array.isArray(names)) {
    return names
      .map((item) => (isPlainObject(item) ? asString(item.name ?? item.value) : asString(item)))
      .filter(Boolean)
  }
  if (isPlainObject(names) && Array.isArray(names.names)) return normalizeNamesInput(names.names)
  if (typeof names === 'string') {
    return names
      .split(/[\n;；]/)
      .map((line) => line.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim())
      .filter(Boolean)
  }
  return []
}

/**
 * Parse a names file: JSON array, `{ names: [...] }`, or one name per line.
 */
export function parseNamesText(text) {
  const source = typeof text === 'string' ? text.trim() : ''
  if (!source) return []
  if (source.startsWith('[') || source.startsWith('{')) {
    try {
      const parsed = JSON.parse(source)
      if (Array.isArray(parsed)) return normalizeNamesInput(parsed)
      if (isPlainObject(parsed) && Array.isArray(parsed.names)) return normalizeNamesInput(parsed.names)
    } catch {
      // fall through to line parsing
    }
  }
  return normalizeNamesInput(source)
}

function bestMatchFor(query, entry) {
  let best = { score: -1, matchType: 'none', candidate: '', isAlias: true }
  const candidates = [
    { value: entry.name, isAlias: false },
    ...entry.aliases.map((alias) => ({ value: alias, isAlias: true })),
  ]
  for (const candidate of candidates) {
    const similarity = nameSimilarity(query, candidate.value)
    const better = similarity.score > best.score
      || (similarity.score === best.score && !candidate.isAlias && best.isAlias)
    if (better) {
      best = {
        score: similarity.score,
        matchType: similarity.matchType,
        candidate: candidate.value,
        isAlias: candidate.isAlias,
      }
    }
  }
  return best
}

/**
 * Screen names against list entries. Returns hits with score and matched alias,
 * unmatched names, and a summary.
 */
export function screenNames(names, entriesInput, options = {}) {
  const queries = [...new Set(normalizeNamesInput(names))]
  const entries = normalizeEntries(entriesInput)
  const rawThreshold = Number(options?.threshold)
  const threshold = Number.isFinite(rawThreshold) ? Math.min(100, Math.max(0, rawThreshold)) : 60

  const hits = []
  for (const query of queries) {
    for (const entry of entries) {
      const match = bestMatchFor(query, entry)
      if (match.score < threshold) continue
      hits.push({
        query,
        entryId: entry.id,
        entryName: entry.name,
        matchedName: match.candidate,
        matchedAlias: match.isAlias ? match.candidate : null,
        matchType: match.matchType,
        score: match.score,
        band: scoreBand(match.score),
        list: entry.list,
        country: entry.country,
      })
    }
  }
  hits.sort((left, right) => right.score - left.score
    || left.query.localeCompare(right.query)
    || left.entryName.localeCompare(right.entryName))

  const matchedNames = new Set(hits.map((hit) => hit.query))
  const unmatched = queries.filter((query) => !matchedNames.has(query))
  const summary = {
    names: queries.length,
    entries: entries.length,
    hits: hits.length,
    matchedNames: matchedNames.size,
    unmatched: unmatched.length,
    exact: hits.filter((hit) => hit.matchType === 'exact').length,
    high: hits.filter((hit) => hit.band === 'high').length,
    medium: hits.filter((hit) => hit.band === 'medium').length,
    low: hits.filter((hit) => hit.band === 'low').length,
    threshold,
  }
  return { hits, unmatched, summary }
}

/**
 * Aggregate counts for a normalized entry array.
 */
export function summarizeEntries(entriesInput) {
  const entries = Array.isArray(entriesInput) ? entriesInput : normalizeEntries(entriesInput)
  const lists = new Map()
  const countries = new Map()
  let aliases = 0
  for (const entry of entries) {
    aliases += Array.isArray(entry.aliases) ? entry.aliases.length : 0
    const list = asString(entry.list) || 'local'
    lists.set(list, (lists.get(list) ?? 0) + 1)
    const country = asString(entry.country)
    if (country) countries.set(country, (countries.get(country) ?? 0) + 1)
  }
  const toRows = (map) => [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((left, right) => right.count - left.count || left.key.localeCompare(right.key))
  return {
    total: entries.length,
    aliases,
    lists: toRows(lists).map((row) => ({ list: row.key, count: row.count })),
    countries: toRows(countries).map((row) => ({ country: row.key, count: row.count })),
  }
}
