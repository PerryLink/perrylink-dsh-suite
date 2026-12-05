/**
 * Pure entity-resolution logic. No DSH imports, no filesystem, no clock, so
 * `node --test` can run without an installed Harness.
 */

export const RECORD_FIELDS = Object.freeze(['name', 'email', 'phone', 'org'])
export const DEFAULT_THRESHOLD = 0.7

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function display(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ')
}

function round3(value) {
  return Math.round(value * 1000) / 1000
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function normalizeText(value) {
  return display(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function normalizeEmail(value) {
  return display(value).toLowerCase().replace(/^mailto:/, '')
}

function phoneDigits(value) {
  return display(value).replace(/\D+/g, '')
}

function wordTokens(value) {
  return normalizeText(value).split(' ').filter(Boolean)
}

function completeness(record) {
  return RECORD_FIELDS.reduce((total, field) => total + (record[field] ? 1 : 0), 0)
}

export function normalizeRecord(record, index = 0) {
  const source = isPlainObject(record) ? record : {}
  const id = display(source.id) || `record-${index + 1}`
  const name = display(source.name)
  const email = normalizeEmail(source.email)
  const phone = display(source.phone)
  const org = display(source.org)
  const emailNorm = email
  const phoneNorm = phoneDigits(phone)
  const nameTokens = wordTokens(name)
  const orgTokens = wordTokens(org)
  const emailTokens = wordTokens(emailNorm.includes('@') ? emailNorm.split('@')[0] : emailNorm)
  const phoneToken = phoneNorm.length >= 7 ? `phone:${phoneNorm}` : ''
  const tokens = [...new Set([...nameTokens, ...orgTokens, ...emailTokens, ...(phoneToken ? [phoneToken] : [])])]
  return {
    id,
    order: index,
    name,
    email,
    phone,
    org,
    nameNorm: normalizeText(name),
    emailNorm,
    phoneNorm,
    nameTokens,
    orgTokens,
    emailTokens,
    tokens,
  }
}

export function tokenJaccard(left, right) {
  const first = new Set(Array.isArray(left) ? left.filter(Boolean) : [])
  const second = new Set(Array.isArray(right) ? right.filter(Boolean) : [])
  if (first.size === 0 || second.size === 0) return 0
  let intersection = 0
  for (const token of first) {
    if (second.has(token)) intersection += 1
  }
  return intersection / (first.size + second.size - intersection)
}

/**
 * Score two normalized records. Exact contact or name signals dominate;
 * otherwise the score is weighted token Jaccard. An organization-only overlap
 * never reaches the default threshold.
 */
export function scorePair(left, right) {
  const a = isPlainObject(left) ? left : {}
  const b = isPlainObject(right) ? right : {}
  const nameSimilarity = tokenJaccard(a.nameTokens, b.nameTokens)
  const orgSimilarity = tokenJaccard(a.orgTokens, b.orgTokens)
  const emailSimilarity = tokenJaccard(a.emailTokens, b.emailTokens)
  const emailExact = Boolean(a.emailNorm) && a.emailNorm === b.emailNorm
  const phoneExact = Boolean(a.phoneNorm) && a.phoneNorm === b.phoneNorm
  const nameExact = Boolean(a.nameNorm) && a.nameNorm === b.nameNorm
  let score = a.nameNorm && b.nameNorm
    ? 0.7 * nameSimilarity + 0.2 * orgSimilarity + 0.1 * emailSimilarity
    : 0.5 * orgSimilarity + 0.3 * emailSimilarity
  if (nameExact) score = Math.max(score, 0.8)
  if (phoneExact) score = Math.max(score, 0.85)
  if (emailExact) score = Math.max(score, 0.95)
  const reasons = []
  if (emailExact) reasons.push('email')
  if (phoneExact) reasons.push('phone')
  if (nameExact) reasons.push('name')
  if (nameSimilarity > 0) reasons.push('name-tokens')
  if (orgSimilarity > 0) reasons.push('org-tokens')
  if (emailSimilarity > 0) reasons.push('email-tokens')
  return { score: round3(clamp(score, 0, 1)), reasons }
}

/**
 * Cluster records whose pair score reaches the threshold. Links are merged
 * transitively with union-find, so a chain of matches forms one cluster.
 */
export function resolveEntities(records, options = {}) {
  const supplied = options?.threshold
  const rawThreshold = supplied === undefined || supplied === null || supplied === ''
    ? Number.NaN
    : Number(supplied)
  const threshold = Number.isFinite(rawThreshold) ? clamp(rawThreshold, 0, 1) : DEFAULT_THRESHOLD
  const source = Array.isArray(records) ? records : []
  const normalized = []
  const seen = new Set()
  let skipped = 0
  let duplicates = 0
  source.forEach((record, index) => {
    if (!isPlainObject(record)) {
      skipped += 1
      return
    }
    const item = normalizeRecord(record, index)
    if (seen.has(item.id)) {
      duplicates += 1
      skipped += 1
      return
    }
    seen.add(item.id)
    normalized.push(item)
  })

  const parent = normalized.map((_, index) => index)
  const find = (start) => {
    let root = start
    while (parent[root] !== root) root = parent[root]
    let current = start
    while (parent[current] !== current) {
      const next = parent[current]
      parent[current] = root
      current = next
    }
    return root
  }
  const union = (left, right) => {
    const first = find(left)
    const second = find(right)
    if (first !== second) parent[second] = first
  }

  const internalLinks = []
  let comparedPairs = 0
  for (let i = 0; i < normalized.length; i += 1) {
    for (let j = i + 1; j < normalized.length; j += 1) {
      comparedPairs += 1
      const scored = scorePair(normalized[i], normalized[j])
      if (scored.score > 0 && scored.score >= threshold) {
        internalLinks.push({ i, j, score: scored.score, reasons: scored.reasons })
        union(i, j)
      }
    }
  }

  const groups = new Map()
  normalized.forEach((record, index) => {
    const root = find(index)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(index)
  })
  const groupsList = [...groups.values()]
  const links = internalLinks.map(({ i, j, score, reasons }) => ({
    a: normalized[i].id,
    b: normalized[j].id,
    score,
    reasons,
  }))
  const clusters = groupsList.map((indices, index) => {
    const members = [...indices].sort((a, b) => normalized[a].order - normalized[b].order)
    const root = find(indices[0])
    const clusterLinks = internalLinks.filter((link) => find(link.i) === root)
    const canonical = [...members].sort((a, b) => (
      completeness(normalized[b]) - completeness(normalized[a])
        || normalized[a].order - normalized[b].order
    ))[0]
    return {
      id: `cluster-${index + 1}`,
      canonicalId: normalized[canonical].id,
      members: members.map((memberIndex) => normalized[memberIndex].id),
      size: members.length,
      confidence: clusterLinks.length > 0
        ? round3(Math.min(...clusterLinks.map((link) => link.score)))
        : 1,
      reasons: [...new Set(clusterLinks.flatMap((link) => link.reasons))].sort(),
    }
  })

  return {
    clusters,
    links,
    summary: {
      records: source.length,
      usable: normalized.length,
      skipped,
      duplicates,
      clusters: clusters.length,
      matchedLinks: links.length,
      singletons: clusters.filter((cluster) => cluster.size === 1).length,
      comparedPairs,
      threshold,
    },
  }
}

export function normalizeClusters(clusters) {
  if (!Array.isArray(clusters)) return []
  const result = []
  for (const raw of clusters) {
    let members = []
    let id = ''
    if (Array.isArray(raw)) {
      members = raw
    } else if (isPlainObject(raw)) {
      id = display(raw.id)
      if (Array.isArray(raw.members)) members = raw.members
      else if (Array.isArray(raw.recordIds)) members = raw.recordIds
    }
    result.push({
      id: id || `cluster-${result.length + 1}`,
      members: [...new Set(members.map((value) => display(value)).filter(Boolean))],
    })
  }
  return result
}

/**
 * Merge each cluster into one canonical entity. The first member of a cluster
 * wins a duplicate membership; unknown ids are counted, not fatal.
 */
export function mergeEntities(records, clusters) {
  const source = Array.isArray(records) ? records : []
  const normalized = []
  const seen = new Set()
  let skippedRecords = 0
  source.forEach((record, index) => {
    if (!isPlainObject(record)) {
      skippedRecords += 1
      return
    }
    const item = normalizeRecord(record, index)
    if (seen.has(item.id)) {
      skippedRecords += 1
      return
    }
    seen.add(item.id)
    normalized.push(item)
  })
  const byId = new Map(normalized.map((record) => [record.id, record]))
  const inputClusters = normalizeClusters(clusters)
  const used = new Set()
  const entities = []
  let invalidClusters = 0
  let skippedMembers = 0

  for (const cluster of inputClusters) {
    const members = []
    for (const id of cluster.members) {
      if (!byId.has(id)) {
        skippedMembers += 1
        continue
      }
      if (used.has(id)) {
        skippedMembers += 1
        continue
      }
      used.add(id)
      members.push(byId.get(id))
    }
    if (members.length === 0) {
      invalidClusters += 1
      continue
    }
    members.sort((a, b) => completeness(b) - completeness(a) || a.order - b.order)
    const base = members[0]
    const ordered = [...members].sort((a, b) => a.order - b.order)
    const values = {}
    const aliases = {}
    for (const field of RECORD_FIELDS) {
      const chosen = members.find((member) => member[field])?.[field] ?? ''
      values[field] = chosen
      const seenValues = new Set([chosen.toLowerCase()])
      const list = []
      for (const member of ordered) {
        const value = member[field]
        if (!value || seenValues.has(value.toLowerCase())) continue
        seenValues.add(value.toLowerCase())
        list.push(value)
      }
      aliases[field] = list
    }
    entities.push({
      id: base.id,
      name: values.name,
      email: values.email,
      phone: values.phone,
      org: values.org,
      recordIds: ordered.map((member) => member.id),
      aliases,
    })
  }

  const unmatched = normalized.filter((record) => !used.has(record.id)).map((record) => record.id)
  return {
    entities,
    unmatched,
    summary: {
      clusters: inputClusters.length,
      entities: entities.length,
      unmatched: unmatched.length,
      invalidClusters,
      skippedMembers,
      skippedRecords,
    },
  }
}
