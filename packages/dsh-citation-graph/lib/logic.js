/**
 * Pure citation-graph logic. No DSH imports, no filesystem, no external
 * bibliography service, so `node --test` runs without an installed Harness.
 */

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function display(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/g, ' ')
}

function normalizeYear(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1 || number > 9999) return null
  return number
}

export function normalizeRefs(input) {
  const source = Array.isArray(input) ? input : []
  const refs = []
  const seen = new Set()
  let skipped = 0
  let duplicates = 0
  for (const raw of source) {
    if (!isPlainObject(raw)) {
      skipped += 1
      continue
    }
    const id = display(raw.id)
    if (!id) {
      skipped += 1
      continue
    }
    if (seen.has(id)) {
      duplicates += 1
      continue
    }
    seen.add(id)
    const references = []
    const known = new Set()
    if (Array.isArray(raw.references)) {
      for (const value of raw.references) {
        const target = display(value)
        if (!target || known.has(target)) continue
        known.add(target)
        references.push(target)
      }
    }
    refs.push({ id, title: display(raw.title), year: normalizeYear(raw.year), references })
  }
  return { refs, skipped, duplicates }
}

function connectedComponents(refs, knownEdges) {
  const adjacency = new Map(refs.map((ref) => [ref.id, []]))
  for (const edge of knownEdges) {
    adjacency.get(edge.from)?.push(edge.to)
    adjacency.get(edge.to)?.push(edge.from)
  }
  const rank = new Map(refs.map((ref, index) => [ref.id, index]))
  const visited = new Set()
  const components = []
  for (const ref of refs) {
    if (visited.has(ref.id)) continue
    const stack = [ref.id]
    visited.add(ref.id)
    const members = []
    while (stack.length > 0) {
      const id = stack.pop()
      members.push(id)
      for (const next of adjacency.get(id) ?? []) {
        if (visited.has(next)) continue
        visited.add(next)
        stack.push(next)
      }
    }
    members.sort((a, b) => rank.get(a) - rank.get(b))
    components.push(members)
  }
  components.sort((a, b) => b.length - a.length || rank.get(a[0]) - rank.get(b[0]))
  return components
}

/**
 * Build the directed citation graph. `edges` run from the citing work to the
 * cited id; `external` marks cites that are not present in the list, and
 * `self` marks self-citations.
 */
export function buildGraph(input) {
  const normalized = normalizeRefs(input)
  const byId = new Map(normalized.refs.map((ref) => [ref.id, ref]))
  const inCount = new Map(normalized.refs.map((ref) => [ref.id, 0]))
  const outCount = new Map(normalized.refs.map((ref) => [ref.id, 0]))
  const edges = []
  const missing = new Set()
  let externalEdges = 0
  let selfReferences = 0
  for (const ref of normalized.refs) {
    for (const target of ref.references) {
      const external = !byId.has(target)
      const self = target === ref.id
      edges.push({ from: ref.id, to: target, external, self })
      outCount.set(ref.id, outCount.get(ref.id) + 1)
      if (external) {
        missing.add(target)
        externalEdges += 1
      } else {
        inCount.set(target, inCount.get(target) + 1)
      }
      if (self) selfReferences += 1
    }
  }
  const knownEdges = edges.filter((edge) => !edge.external)
  const components = connectedComponents(normalized.refs, knownEdges)
  const nodes = normalized.refs.map((ref) => ({
    id: ref.id,
    title: ref.title,
    year: ref.year,
    inDegree: inCount.get(ref.id),
    outDegree: outCount.get(ref.id),
  }))
  const inDegree = Object.fromEntries(nodes.map((node) => [node.id, node.inDegree]))
  const outDegree = Object.fromEntries(nodes.map((node) => [node.id, node.outDegree]))
  return {
    nodes,
    edges,
    inDegree,
    outDegree,
    components,
    missing: [...missing].sort(),
    summary: {
      nodes: nodes.length,
      edges: edges.length,
      knownEdges: knownEdges.length,
      externalEdges,
      selfReferences,
      components: components.length,
      missing: missing.size,
      isolated: nodes.filter((node) => node.inDegree === 0 && node.outDegree === 0).length,
      skipped: normalized.skipped,
      duplicates: normalized.duplicates,
    },
  }
}

/**
 * Report related-work gaps: required ids that are absent, dangling references,
 * isolated and undated works, and gaps between consecutive publication years.
 */
export function citationGaps(input, options = {}) {
  const graph = buildGraph(input)
  const required = Array.isArray(options?.required)
    ? [...new Set(options.required.map((value) => display(value)).filter(Boolean))].sort()
    : []
  const known = new Set(graph.nodes.map((node) => node.id))
  const missing = required.filter((id) => !known.has(id))
  const isolated = graph.nodes
    .filter((node) => node.inDegree === 0 && node.outDegree === 0)
    .map((node) => node.id)
  const undated = graph.nodes.filter((node) => node.year === null).map((node) => node.id)
  const years = [...new Set(graph.nodes.map((node) => node.year).filter((year) => year !== null))].sort((a, b) => a - b)
  const yearGaps = []
  for (let index = 1; index < years.length; index += 1) {
    const span = years[index] - years[index - 1] - 1
    if (span > 0) yearGaps.push({ from: years[index - 1], to: years[index], span })
  }
  return {
    missing,
    dangling: graph.missing,
    isolated,
    undated,
    yearGaps,
    years: {
      min: years.length > 0 ? years[0] : 0,
      max: years.length > 0 ? years[years.length - 1] : 0,
      count: years.length,
    },
    summary: {
      required: required.length,
      missing: missing.length,
      dangling: graph.missing.length,
      isolated: isolated.length,
      undated: undated.length,
      yearGaps: yearGaps.length,
      nodes: graph.nodes.length,
    },
  }
}
