import test from 'node:test'
import assert from 'node:assert/strict'
import {
  findCycle,
  listTemplates,
  normalizeWorkflow,
  planWorkflow,
  validateWorkflow,
} from '../lib/logic.js'

const release = {
  id: 'release',
  name: 'Release',
  steps: [
    { id: 'scope', title: 'Freeze scope', dependsOn: [], inputs: ['brief'] },
    { id: 'build', title: 'Build', dependsOn: ['scope'] },
    { id: 'docs', title: 'Update docs', dependsOn: ['scope'] },
    { id: 'test', title: 'Test', dependsOn: ['build'] },
    { id: 'approve', title: 'Approve', dependsOn: ['test', 'docs'] },
  ],
}

test('validateWorkflow accepts a well-formed template', () => {
  const result = validateWorkflow(release)
  assert.equal(result.valid, true)
  assert.equal(result.stepCount, 5)
  assert.deepEqual(result.errors, [])
})

test('validateWorkflow reports duplicate step ids', () => {
  const result = validateWorkflow({
    id: 'dup',
    steps: [
      { id: 'a', dependsOn: [] },
      { id: 'a', dependsOn: [] },
    ],
  })
  assert.equal(result.valid, false)
  const error = result.errors.find((item) => item.code === 'duplicate-step-id')
  assert.equal(error.stepId, 'a')
  assert.equal(error.count, 2)
})

test('validateWorkflow reports missing dependencies', () => {
  const result = validateWorkflow({
    id: 'missing-dep',
    steps: [{ id: 'a', dependsOn: ['ghost'] }],
  })
  assert.equal(result.valid, false)
  assert.deepEqual(
    result.errors.filter((item) => item.code === 'missing-dependency').map((item) => item.dependency),
    ['ghost'],
  )
})

test('validateWorkflow reports a dependency cycle', () => {
  const result = validateWorkflow({
    id: 'cycle',
    steps: [
      { id: 'a', dependsOn: ['b'] },
      { id: 'b', dependsOn: ['a'] },
    ],
  })
  assert.equal(result.valid, false)
  const error = result.errors.find((item) => item.code === 'cycle')
  assert.equal(error.cycle[0], error.cycle.at(-1))
  assert.deepEqual([...new Set(error.cycle)].sort(), ['a', 'b'])
})

test('validateWorkflow rejects malformed input without throwing', () => {
  for (const value of [null, undefined, 'nope', 42, []]) {
    const result = validateWorkflow(value)
    assert.equal(result.valid, false)
    assert.equal(result.errors[0].code, 'invalid-template')
  }
  const empty = validateWorkflow({ id: 'empty', steps: [] })
  assert.equal(empty.valid, false)
  assert.equal(empty.errors.some((item) => item.code === 'no-steps'), true)
})

test('planWorkflow places steps in topological layers', () => {
  const plan = planWorkflow(release)
  assert.equal(plan.valid, true)
  assert.deepEqual(plan.layers.map((layer) => layer.level), [0, 1, 2, 3])
  assert.deepEqual(plan.layers[0].steps.map((step) => step.id), ['scope'])
  assert.deepEqual(plan.layers[1].steps.map((step) => step.id), ['build', 'docs'])
  assert.deepEqual(plan.layers[3].steps.map((step) => step.id), ['approve'])
  assert.deepEqual(plan.order, ['scope', 'build', 'docs', 'test', 'approve'])
})

test('planWorkflow keeps independent steps in one layer and preserves inputs', () => {
  const plan = planWorkflow({
    id: 'parallel',
    steps: [
      { id: 'a', dependsOn: [], inputs: ['x', 'x', 'y'] },
      { id: 'b', dependsOn: [] },
      { id: 'c', dependsOn: ['a', 'b'] },
    ],
  })
  assert.deepEqual(plan.layers[0].steps.map((step) => step.id), ['a', 'b'])
  assert.deepEqual(plan.layers[0].steps[0].inputs, ['x', 'y'])
  assert.equal(plan.layers[1].steps[0].id, 'c')
})

test('planWorkflow terminates on a cycle and reports blocked steps', () => {
  const plan = planWorkflow({
    id: 'loop',
    steps: [
      { id: 'root', dependsOn: [] },
      { id: 'a', dependsOn: ['b'] },
      { id: 'b', dependsOn: ['a'] },
    ],
  })
  assert.equal(plan.valid, false)
  assert.deepEqual(plan.layers[0].steps.map((step) => step.id), ['root'])
  assert.deepEqual(plan.cycles.slice(0, -1).sort(), ['a', 'b'])
  assert.deepEqual(plan.blocked, ['a', 'b'])
  assert.equal(plan.order.length, 1)
})

test('planWorkflow leaves steps with missing dependencies out of layers', () => {
  const plan = planWorkflow({
    id: 'orphan',
    steps: [
      { id: 'a', dependsOn: [] },
      { id: 'b', dependsOn: ['ghost'] },
    ],
  })
  assert.deepEqual(plan.order, ['a'])
  assert.deepEqual(plan.blocked, ['b'])
  assert.deepEqual(plan.missingDependencies, [{ stepId: 'b', dependency: 'ghost' }])
})

test('findCycle returns null for acyclic input and a closed path for cycles', () => {
  assert.equal(findCycle(release), null)
  assert.deepEqual(findCycle({
    id: 'self',
    steps: [{ id: 'a', dependsOn: ['a'] }],
  }), ['a', 'a'])
})

test('normalizeWorkflow applies safe defaults', () => {
  const normalized = normalizeWorkflow({ steps: [{ id: 'a' }, null] })
  assert.equal(normalized.id, '')
  assert.equal(normalized.name, '')
  assert.equal(normalized.steps[0].title, 'a')
  assert.deepEqual(normalized.steps[0].dependsOn, [])
  assert.deepEqual(normalized.steps[1].inputs, [])
})

test('listTemplates normalizes arrays and object maps, flagging invalid entries', () => {
  const fromArray = listTemplates([
    { id: 'zeta', name: 'Zeta', steps: [{ id: 's' }] },
    { id: 'alpha', steps: [] },
  ])
  assert.deepEqual(fromArray.map((item) => item.id), ['alpha', 'zeta'])
  assert.equal(fromArray[0].valid, false)
  assert.equal(fromArray[1].valid, true)

  const fromMap = listTemplates({
    'file-name': { id: '', name: 'No id', steps: [{ id: 's' }] },
    broken: null,
  })
  assert.deepEqual(fromMap.map((item) => item.id), ['broken', 'file-name'])
  assert.equal(fromMap.every((item) => item.valid === false), true)
})
