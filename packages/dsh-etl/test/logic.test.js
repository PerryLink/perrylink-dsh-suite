import test from 'node:test'
import assert from 'node:assert/strict'
import { lineage, planPipeline, runPipeline } from '../lib/logic.js'

const linear = {
  steps: [
    { id: 'extract', type: 'extract', input: 'src.csv', output: 'raw.json', dependsOn: [] },
    { id: 'clean', type: 'transform', input: 'raw.json', output: 'clean.json', dependsOn: ['extract'] },
    { id: 'load', type: 'load', input: 'clean.json', output: 'db.users', dependsOn: ['clean'] },
  ],
}

test('plan orders steps after their dependencies', () => {
  const plan = planPipeline(linear)
  assert.equal(plan.ok, true)
  assert.deepEqual(plan.order, ['extract', 'clean', 'load'])
  assert.equal(plan.steps.length, 3)
  assert.deepEqual(plan.summary, { total: 3, planned: 3, blocked: 0, errors: 0, warnings: 0 })
})

test('plan is stable for independent steps in declaration order', () => {
  const plan = planPipeline({
    steps: [
      { id: 'a', type: 'extract', input: 'one', output: 'x' },
      { id: 'b', type: 'load', input: 'x', output: 'y', dependsOn: ['a'] },
      { id: 'c', type: 'load', input: 'z', output: 'w' },
    ],
  })
  assert.equal(plan.ok, true)
  assert.deepEqual(plan.order, ['a', 'c', 'b'])
})

test('cycle detection reports the path and blocks every step', () => {
  const plan = planPipeline({
    steps: [
      { id: 'a', type: 'extract', input: 'x', output: 'y', dependsOn: ['b'] },
      { id: 'b', type: 'transform', input: 'y', output: 'x', dependsOn: ['a'] },
    ],
  })
  assert.equal(plan.ok, false)
  assert.equal(plan.cycles.length, 1)
  assert.deepEqual(new Set(plan.cycles[0]), new Set(['a', 'b']))
  assert.deepEqual(plan.blocked, ['a', 'b'])
  assert.deepEqual(plan.order, [])
  assert.deepEqual(plan.summary, { total: 2, planned: 0, blocked: 2, errors: 0, warnings: 0 })
})

test('duplicate ids, invalid types, and missing dependencies are errors', () => {
  const plan = planPipeline({
    steps: [
      { id: 'a', type: 'extract', input: 'x', output: 'y' },
      { id: 'a', type: 'load', input: 'y', output: 'z' },
      { id: 'b', type: 'merge', input: 'y', output: 'z', dependsOn: ['ghost'] },
    ],
  })
  assert.equal(plan.ok, false)
  assert.deepEqual(plan.errors.map((error) => error.code), ['duplicate-id', 'invalid-type', 'missing-dependency'])
  assert.equal(plan.steps.length, 2)
})

test('malformed and empty pipelines are reported instead of throwing', () => {
  const malformed = planPipeline(null)
  assert.equal(malformed.ok, false)
  assert.equal(malformed.summary.errors, 1)
  assert.equal(malformed.steps.length, 0)

  const empty = planPipeline({ steps: [] })
  assert.equal(empty.ok, false)
  assert.equal(empty.errors[0].code, 'empty-pipeline')

  const badSteps = planPipeline({ steps: 'no' })
  assert.equal(badSteps.ok, false)
  assert.equal(badSteps.errors.some((error) => error.code === 'invalid-steps'), true)
})

test('run records succeeded status and passes results to the handler', async () => {
  const seen = []
  const run = await runPipeline(linear, async (step, context) => {
    seen.push({ id: step.id, prior: Object.keys(context.results).length })
    return { ok: true, id: step.id }
  })
  assert.equal(run.ok, true)
  assert.deepEqual(run.order, ['extract', 'clean', 'load'])
  assert.equal(run.steps.every((step) => step.status === 'succeeded'), true)
  assert.deepEqual(run.summary, { total: 3, succeeded: 3, failed: 0, blocked: 0 })
  assert.deepEqual(seen.map((entry) => entry.id), ['extract', 'clean', 'load'])
  assert.deepEqual(seen.map((entry) => entry.prior), [0, 1, 2])
})

test('a failed step blocks dependents while independent steps continue', async () => {
  const run = await runPipeline({
    steps: [
      { id: 'a', type: 'extract', input: 'x', output: 'y' },
      { id: 'b', type: 'transform', input: 'y', output: 'z', dependsOn: ['a'] },
      { id: 'c', type: 'load', input: 'z', output: 'db', dependsOn: ['a'] },
      { id: 'd', type: 'load', input: 'other', output: 'db.other' },
    ],
  }, (step) => (step.id === 'a' ? { ok: false, error: 'boom' } : { ok: true }))
  assert.equal(run.ok, false)
  assert.equal(run.steps.find((step) => step.id === 'a').error, 'boom')
  assert.deepEqual(
    run.steps.map((step) => [step.id, step.status]),
    [['a', 'failed'], ['b', 'blocked'], ['c', 'blocked'], ['d', 'succeeded']],
  )
  assert.deepEqual(run.summary, { total: 4, succeeded: 1, failed: 1, blocked: 2 })
})

test('a throwing handler fails the step and blocks dependents', async () => {
  const run = await runPipeline(linear, () => {
    throw new Error('handler exploded')
  })
  assert.equal(run.ok, false)
  assert.equal(run.steps[0].status, 'failed')
  assert.equal(run.steps[0].error, 'handler exploded')
  assert.equal(run.steps[1].status, 'blocked')
  assert.deepEqual(run.summary, { total: 3, succeeded: 0, failed: 1, blocked: 2 })
})

test('an unrunnable plan blocks every step without calling the handler', async () => {
  let calls = 0
  const run = await runPipeline({
    steps: [
      { id: 'a', type: 'extract', input: 'x', output: 'y', dependsOn: ['b'] },
      { id: 'b', type: 'load', input: 'y', output: 'x', dependsOn: ['a'] },
    ],
  }, () => {
    calls += 1
    return { ok: true }
  })
  assert.equal(calls, 0)
  assert.equal(run.ok, false)
  assert.deepEqual(run.steps.map((step) => step.status), ['blocked', 'blocked'])
  assert.deepEqual(run.summary, { total: 2, succeeded: 0, failed: 0, blocked: 2 })
})

test('lineage contains dependency and inferred data edges', () => {
  const graph = lineage({
    steps: [
      { id: 'extract', type: 'extract', input: 'src.csv', output: 'raw.csv' },
      { id: 'clean', type: 'transform', input: 'raw.csv', output: 'clean.csv', dependsOn: ['extract'] },
      { id: 'load', type: 'load', input: 'clean.csv', output: 'db.users', dependsOn: ['clean'] },
      { id: 'report', type: 'load', input: 'raw.csv', output: 'report.csv' },
    ],
  })
  assert.equal(graph.nodes.length, 4)
  assert.equal(graph.summary.nodes, 4)
  assert.equal(graph.summary.edges, 3)
  assert.equal(graph.summary.dependencyEdges, 2)
  assert.equal(graph.summary.dataEdges, 1)
  assert.deepEqual(
    graph.edges.find((edge) => edge.kind === 'data'),
    { from: 'extract', to: 'report', kind: 'data', artifact: 'raw.csv' },
  )
  assert.equal(graph.edges.find((edge) => edge.from === 'extract' && edge.to === 'clean').artifact, 'raw.csv')
  assert.deepEqual(graph.nodes[2].dependsOn, ['clean'])
})

test('lineage tolerates malformed input', () => {
  const graph = lineage(null)
  assert.deepEqual(graph.nodes, [])
  assert.deepEqual(graph.edges, [])
  assert.deepEqual(graph.summary, { nodes: 0, edges: 0, dependencyEdges: 0, dataEdges: 0 })
})
