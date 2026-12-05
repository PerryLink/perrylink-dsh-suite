import test from 'node:test'
import assert from 'node:assert/strict'
import { buildGraph, citationGaps, normalizeRefs } from '../lib/logic.js'

test('normalization bounds years, dedupes references, and skips malformed rows', () => {
  const result = normalizeRefs([
    null,
    { id: '' },
    { id: 'a', title: '  A   Paper ', year: '2019', references: ['b', 'b', '', 3] },
    { id: 'a', title: 'duplicate' },
    { id: 'b', year: 99999, references: null },
  ])
  assert.equal(result.refs.length, 2)
  assert.deepEqual(result.refs[0], {
    id: 'a',
    title: 'A Paper',
    year: 2019,
    references: ['b', '3'],
  })
  assert.deepEqual(result.refs[1], { id: 'b', title: '', year: null, references: [] })
  assert.equal(result.skipped, 2)
  assert.equal(result.duplicates, 1)
})

test('buildGraph returns nodes, edges, degrees, and one component', () => {
  const graph = buildGraph([
    { id: 'a', title: 'A', year: 2018, references: ['b'] },
    { id: 'b', title: 'B', year: 2019, references: ['c'] },
    { id: 'c', title: 'C', year: 2020, references: [] },
    { id: 'd', title: 'D', year: 2021, references: ['a', 'c'] },
  ])
  assert.deepEqual(graph.nodes.map((node) => node.id), ['a', 'b', 'c', 'd'])
  assert.equal(graph.edges.length, 4)
  assert.deepEqual(graph.inDegree, { a: 1, b: 1, c: 2, d: 0 })
  assert.deepEqual(graph.outDegree, { a: 1, b: 1, c: 0, d: 2 })
  assert.deepEqual(graph.components, [['a', 'b', 'c', 'd']])
  assert.deepEqual(graph.missing, [])
  assert.deepEqual(graph.summary, {
    nodes: 4,
    edges: 4,
    knownEdges: 4,
    externalEdges: 0,
    selfReferences: 0,
    components: 1,
    missing: 0,
    isolated: 0,
    skipped: 0,
    duplicates: 0,
  })
})

test('external and self references are flagged and still counted in degrees', () => {
  const graph = buildGraph([
    { id: 'a', year: 2020, references: ['x', 'a'] },
    { id: 'b', year: 2021, references: ['a'] },
  ])
  assert.deepEqual(graph.edges, [
    { from: 'a', to: 'x', external: true, self: false },
    { from: 'a', to: 'a', external: false, self: true },
    { from: 'b', to: 'a', external: false, self: false },
  ])
  assert.deepEqual(graph.missing, ['x'])
  assert.deepEqual(graph.inDegree, { a: 2, b: 0 })
  assert.deepEqual(graph.outDegree, { a: 2, b: 1 })
  assert.deepEqual(graph.components, [['a', 'b']])
  assert.equal(graph.summary.knownEdges, 2)
  assert.equal(graph.summary.externalEdges, 1)
  assert.equal(graph.summary.selfReferences, 1)
})

test('components cover disconnected and isolated works', () => {
  const graph = buildGraph([
    { id: 'a', references: ['b'] },
    { id: 'b', references: [] },
    { id: 'c', references: ['d'] },
    { id: 'd', references: [] },
    { id: 'e', references: [] },
  ])
  assert.deepEqual(graph.components, [['a', 'b'], ['c', 'd'], ['e']])
  assert.equal(graph.summary.components, 3)
  assert.equal(graph.summary.isolated, 1)
})

test('citationGaps reports missing required work, dangling ids, and isolation', () => {
  const gaps = citationGaps([
    { id: 'a', year: 2018, references: ['b', 'x'] },
    { id: 'b', year: 2021, references: [] },
    { id: 'c', year: 2023, references: [] },
  ], { required: ['a', 'd', 'd', ''] })
  assert.deepEqual(gaps.missing, ['d'])
  assert.deepEqual(gaps.dangling, ['x'])
  assert.deepEqual(gaps.isolated, ['c'])
  assert.deepEqual(gaps.undated, [])
  assert.deepEqual(gaps.yearGaps, [
    { from: 2018, to: 2021, span: 2 },
    { from: 2021, to: 2023, span: 1 },
  ])
  assert.deepEqual(gaps.years, { min: 2018, max: 2023, count: 3 })
  assert.deepEqual(gaps.summary, {
    required: 2,
    missing: 1,
    dangling: 1,
    isolated: 1,
    undated: 0,
    yearGaps: 2,
    nodes: 3,
  })
})

test('citationGaps reports undated works and sparse year ranges', () => {
  const gaps = citationGaps([
    { id: 'a', year: 2000, references: [] },
    { id: 'b', year: '2005', references: [] },
    { id: 'c', references: [] },
    { id: 'd', year: 'unknown', references: [] },
  ])
  assert.deepEqual(gaps.undated, ['c', 'd'])
  assert.deepEqual(gaps.yearGaps, [{ from: 2000, to: 2005, span: 4 }])
  assert.deepEqual(gaps.years, { min: 2000, max: 2005, count: 2 })
  assert.equal(gaps.summary.isolated, 4)
})

test('an empty required list and no references produce no gaps', () => {
  const gaps = citationGaps([{ id: 'a', year: 2020, references: [] }])
  assert.deepEqual(gaps.missing, [])
  assert.deepEqual(gaps.isolated, ['a'])
  assert.deepEqual(gaps.yearGaps, [])
  assert.deepEqual(gaps.summary, {
    required: 0,
    missing: 0,
    dangling: 0,
    isolated: 1,
    undated: 0,
    yearGaps: 0,
    nodes: 1,
  })
})

test('malformed input yields an empty graph instead of throwing', () => {
  const graph = buildGraph(null)
  assert.deepEqual(graph.nodes, [])
  assert.deepEqual(graph.edges, [])
  assert.deepEqual(graph.inDegree, {})
  assert.deepEqual(graph.outDegree, {})
  assert.deepEqual(graph.components, [])
  assert.deepEqual(graph.missing, [])
  assert.deepEqual(graph.summary, {
    nodes: 0,
    edges: 0,
    knownEdges: 0,
    externalEdges: 0,
    selfReferences: 0,
    components: 0,
    missing: 0,
    isolated: 0,
    skipped: 0,
    duplicates: 0,
  })

  const gaps = citationGaps(null, { required: null })
  assert.deepEqual(gaps.years, { min: 0, max: 0, count: 0 })
  assert.deepEqual(gaps.summary, {
    required: 0,
    missing: 0,
    dangling: 0,
    isolated: 0,
    undated: 0,
    yearGaps: 0,
    nodes: 0,
  })
})
