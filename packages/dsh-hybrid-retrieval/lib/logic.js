/**
 * Pure hybrid-retrieval logic: an in-memory inverted-ish index with BM25-ish
 * scoring, tag filters, and explanations. No DSH imports, so `node --test`
 * can run it without an installed Harness.
 *
 * Documents are `{ id, title, text, tags }`. The index is JSON-serializable;
 * CJK text is tokenized into unigrams and bigrams so queries work without a
 * segmenter.
 */

export const BM25_K1 = 1.2
export const BM25_B = 0.75

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
const WORD = /[\p{L}\p{N}]+/gu

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function round(value, digits = 4) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function fixed(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toFixed(4) : '0.0000'
}

function splitSegments(word) {
  const segments = []
  let buffer = ''
  let mode = null
  for (const char of word) {
    const isCjk = CJK.test(char)
    if (mode === null || mode === isCjk) {
      buffer += char
      mode = isCjk
      continue
    }
    segments.push(buffer)
    buffer = char
    mode = isCjk
  }
  if (buffer) segments.push(buffer)
  return segments
}

/**
 * Lower-case word tokenizer with CJK support. Each CJK run emits its
 * characters and adjacent bigrams: `中文检索` -> 中, 文, 检, 索, 中文, 文检, 检索.
 */
export function tokenize(text) {
  const normalized = String(text ?? '').normalize('NFKC').toLowerCase()
  const words = normalized.match(WORD) ?? []
  const tokens = []
  for (const word of words) {
    if (!CJK.test(word)) {
      tokens.push(word)
      continue
    }
    for (const segment of splitSegments(word)) {
      if (!CJK.test(segment)) {
        tokens.push(segment)
        continue
      }
      const chars = [...segment]
      tokens.push(...chars)
      for (let index = 0; index + 1 < chars.length; index += 1) {
        tokens.push(`${chars[index]}${chars[index + 1]}`)
      }
    }
  }
  return tokens
}

function normalizeTags(value) {
  const list = Array.isArray(value) ? value : typeof value === 'string' ? [value] : []
  return [...new Set(list.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))]
}

/**
 * Build an index from documents. Malformed documents are counted as skipped;
 * duplicate ids keep the first document and increment `duplicates`. Titles
 * contribute twice to term frequency and length, a light field boost.
 */
export function buildIndex(docsInput) {
  const source = Array.isArray(docsInput)
    ? docsInput
    : isPlainObject(docsInput) && Array.isArray(docsInput.docs)
      ? docsInput.docs
      : []

  const docs = []
  const df = Object.create(null)
  const seen = new Set()
  let skipped = 0
  let duplicates = 0
  let totalLength = 0

  source.forEach((doc, index) => {
    if (!isPlainObject(doc)) {
      skipped += 1
      return
    }
    const id = String(doc.id ?? doc.docId ?? `doc-${index + 1}`).trim() || `doc-${index + 1}`
    if (seen.has(id)) {
      duplicates += 1
      return
    }
    seen.add(id)

    const title = String(doc.title ?? doc.name ?? '')
    const text = String(doc.text ?? doc.content ?? doc.body ?? '')
    const tags = normalizeTags(doc.tags)
    const titleTokens = tokenize(title)
    const bodyTokens = tokenize(`${text} ${tags.join(' ')}`)
    const terms = Object.create(null)
    for (const token of titleTokens) terms[token] = (terms[token] ?? 0) + 2
    for (const token of bodyTokens) terms[token] = (terms[token] ?? 0) + 1
    const length = titleTokens.length * 2 + bodyTokens.length
    totalLength += length
    for (const term of Object.keys(terms)) df[term] = (df[term] ?? 0) + 1
    docs.push({ id, title, text, tags, length, terms })
  })

  const docCount = docs.length
  return {
    version: 1,
    k1: BM25_K1,
    b: BM25_B,
    docCount,
    avgLength: docCount > 0 ? round(totalLength / docCount, 4) : 0,
    totalTerms: Object.keys(df).length,
    skipped,
    duplicates,
    df,
    docs,
  }
}

/**
 * Accept a built index, a `{ docs: [...] }` wrapper, or a bare docs array.
 * When term data is missing or inconsistent, rebuild from the documents.
 */
export function normalizeIndex(input) {
  if (Array.isArray(input)) return buildIndex(input)
  if (!isPlainObject(input) || !Array.isArray(input.docs)) return buildIndex([])
  const docs = input.docs.filter((doc) => isPlainObject(doc))
  const needsRebuild = !isPlainObject(input.df)
    || docs.some((doc) => !isPlainObject(doc.terms) || !Number.isFinite(Number(doc.length)))
  if (needsRebuild) return buildIndex(input.docs)

  const docCount = Number.isFinite(Number(input.docCount)) ? Math.max(0, Math.floor(Number(input.docCount))) : docs.length
  const avgLength = Number(input.avgLength)
  return {
    version: 1,
    k1: Number.isFinite(Number(input.k1)) ? Number(input.k1) : BM25_K1,
    b: Number.isFinite(Number(input.b)) ? Number(input.b) : BM25_B,
    docCount,
    avgLength: Number.isFinite(avgLength) && avgLength > 0 ? avgLength : 1,
    totalTerms: Object.keys(input.df).length,
    skipped: Number.isFinite(Number(input.skipped)) ? Math.max(0, Number(input.skipped)) : 0,
    duplicates: Number.isFinite(Number(input.duplicates)) ? Math.max(0, Number(input.duplicates)) : 0,
    df: input.df,
    docs: docs.map((doc) => ({
      id: String(doc.id ?? ''),
      title: String(doc.title ?? ''),
      text: String(doc.text ?? ''),
      tags: normalizeTags(doc.tags),
      length: Math.max(0, Number(doc.length) || 0),
      terms: doc.terms,
    })),
  }
}

export function normalizeFilters(input) {
  if (!isPlainObject(input)) return { tags: [], tagMode: 'any' }
  const raw = input.tags ?? input.tag
  const tags = normalizeTags(raw)
  return { tags, tagMode: input.tagMode === 'all' ? 'all' : 'any' }
}

function matchesFilters(doc, filters) {
  if (filters.tags.length === 0) return true
  if (filters.tagMode === 'all') return filters.tags.every((tag) => doc.tags.includes(tag))
  return filters.tags.some((tag) => doc.tags.includes(tag))
}

function snippet(text) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  return value.length > 160 ? `${value.slice(0, 157)}...` : value
}

function clampLimit(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 10
  return Math.min(100, Math.max(1, Math.floor(number)))
}

/**
 * Score documents against a query with BM25-ish term weights and optional tag
 * filtering. An empty query returns no results. `total` counts all positive
 * matches before `limit` is applied.
 */
export function queryIndex(indexInput, input = {}) {
  const index = normalizeIndex(indexInput)
  const query = typeof input?.query === 'string' ? input.query : ''
  const filters = normalizeFilters(input?.filters)
  const limit = clampLimit(input?.limit)
  const queryTerms = [...new Set(tokenize(query))]
  if (queryTerms.length === 0) {
    return { query, total: 0, limit, results: [] }
  }

  const denominatorBase = index.avgLength > 0 ? index.avgLength : 1
  const results = []
  for (const doc of index.docs) {
    if (!matchesFilters(doc, filters)) continue
    let score = 0
    const matchedTerms = []
    for (const term of queryTerms) {
      const tf = Number(doc.terms[term] ?? 0)
      if (!Number.isFinite(tf) || tf <= 0) continue
      const df = Number(index.df[term] ?? 0)
      const idf = Math.log(1 + ((index.docCount - df + 0.5) / (df + 0.5)))
      const denominator = tf + index.k1 * (1 - index.b + index.b * (doc.length / denominatorBase))
      const termScore = idf * ((tf * (index.k1 + 1)) / denominator)
      score += termScore
      matchedTerms.push({
        term,
        tf,
        idf: round(idf),
        score: round(termScore),
      })
    }
    if (score <= 0) continue
    results.push({
      id: doc.id,
      title: doc.title,
      tags: doc.tags,
      score: round(score),
      matchedTerms,
      snippet: snippet(doc.text),
    })
  }

  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  return {
    query,
    total: results.length,
    limit,
    results: results.slice(0, limit),
  }
}

/**
 * Explain one query result: score, each matched term's tf/idf/contribution,
 * and the document tags. Accepts any object with a `matchedTerms` array.
 */
export function explain(result) {
  if (!isPlainObject(result)) return 'no result to explain'
  const id = String(result.id ?? '(unknown)')
  const score = fixed(result.score)
  const matches = Array.isArray(result.matchedTerms) ? result.matchedTerms.filter((match) => isPlainObject(match)) : []
  const tags = normalizeTags(result.tags)
  const tagText = tags.length > 0 ? `; tags: ${tags.join(', ')}` : ''
  if (matches.length === 0) return `${id}: score ${score}; no query terms matched${tagText}`
  const terms = matches
    .map((match) => `${match.term} (tf ${match.tf}, idf ${fixed(match.idf)}, ${fixed(match.score)})`)
    .join(', ')
  return `${id}: score ${score}; matched ${matches.length} term(s): ${terms}${tagText}`
}

/**
 * Parse a docs file body: a JSON array, `{ docs: [...] }`, one JSON object, or
 * JSONL. Unparseable JSONL lines become null so callers can report them.
 */
export function parseDocsText(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (!trimmed) return []
  try {
    const parsed = JSON.parse(trimmed)
    if (Array.isArray(parsed)) return parsed
    if (isPlainObject(parsed) && Array.isArray(parsed.docs)) return parsed.docs
    if (isPlainObject(parsed)) return [parsed]
    return []
  } catch {
    // Not one JSON document; try JSONL below.
  }
  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return null
      }
    })
}
