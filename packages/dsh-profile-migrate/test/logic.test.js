import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyPlan,
  exportProfile,
  importPlan,
  validateProfile,
} from '../lib/logic.js'

const current = {
  version: 1,
  plugins: [
    { name: 'alpha', version: '1.0.0', enabled: true, config: { mode: 'a', deep: { x: 1, y: 2 } } },
    { name: 'beta', version: '0.1.0', enabled: true, config: {} },
    { name: 'gone', version: '2.0.0', enabled: false, config: {} },
  ],
  settings: { theme: 'dark', nested: { a: 1, b: 2 } },
}

test('exportProfile normalizes the array shorthand and plugin defaults', () => {
  const profile = exportProfile([
    { name: ' alpha ', version: '1.0.0' },
    null,
    { id: 'beta', version: '2.0.0', enabled: false, config: { x: 1 } },
  ])
  assert.equal(profile.version, 1)
  assert.deepEqual(profile.settings, {})
  assert.deepEqual(profile.plugins[0], { name: 'alpha', version: '1.0.0', enabled: true, config: {} })
  assert.deepEqual(profile.plugins[1], { name: 'beta', version: '2.0.0', enabled: false, config: { x: 1 } })
})

test('exportProfile drops nameless entries and lets the last duplicate win', () => {
  const profile = exportProfile({
    version: 3,
    plugins: [
      { name: 'a', version: '1.0.0' },
      { name: 'b', version: '1.0.0' },
      { name: 'a', version: '2.0.0', enabled: false },
      { version: '9.9.9' },
    ],
    settings: { theme: 'light' },
  })
  assert.equal(profile.version, 3)
  assert.deepEqual(profile.plugins.map((plugin) => plugin.name), ['a', 'b'])
  assert.equal(profile.plugins[0].version, '2.0.0')
  assert.equal(profile.plugins[0].enabled, false)
  assert.deepEqual(profile.settings, { theme: 'light' })
})

test('validateProfile accepts a well-formed export', () => {
  const result = validateProfile({
    version: 1,
    plugins: [{ name: 'alpha', version: '1.0.0', enabled: true, config: {} }],
    settings: { theme: 'dark' },
  })
  assert.equal(result.ok, true)
  assert.deepEqual(result.errors, [])
  assert.equal(result.normalized.plugins.length, 1)
})

test('validateProfile reports structural errors without throwing', () => {
  const result = validateProfile({
    version: 0,
    plugins: [
      { name: '', version: 3, enabled: 'yes', config: [] },
      'not-a-plugin',
    ],
    settings: [],
  })
  assert.equal(result.ok, false)
  assert.equal(result.normalized, null)
  const paths = result.errors.map((error) => error.path)
  assert.equal(paths.includes('version'), true)
  assert.equal(paths.includes('plugins[0].name'), true)
  assert.equal(paths.includes('plugins[0].version'), true)
  assert.equal(paths.includes('plugins[0].enabled'), true)
  assert.equal(paths.includes('plugins[0].config'), true)
  assert.equal(paths.includes('plugins[1]'), true)
  assert.equal(paths.includes('settings'), true)
})

test('validateProfile rejects duplicate plugin names and non-objects', () => {
  const duplicate = validateProfile({
    version: 1,
    plugins: [
      { name: 'same', version: '1.0.0' },
      { name: 'same', version: '1.0.0' },
    ],
  })
  assert.equal(duplicate.ok, false)
  assert.equal(duplicate.errors.some((error) => error.message.includes('duplicate')), true)

  const missing = validateProfile(null)
  assert.equal(missing.ok, false)
  assert.deepEqual(missing.errors, [{ path: '', message: 'profile must be an object' }])
})

test('importPlan reports added and removed plugins', () => {
  const plan = importPlan({
    version: 1,
    plugins: [
      { name: 'alpha', version: '1.0.0', config: { mode: 'a', deep: { y: 2, x: 1 } } },
      { name: 'new', version: '1.0.0' },
    ],
    settings: { theme: 'dark', nested: { b: 2, a: 1 } },
  }, current)
  assert.deepEqual(plan.added.map((plugin) => plugin.name), ['new'])
  assert.deepEqual(plan.removed.map((plugin) => plugin.name), ['beta', 'gone'])
  assert.deepEqual(plan.unchanged, ['alpha'])
  assert.equal(plan.changed.length, 0)
  assert.equal(plan.settings.changed, false)
})

test('importPlan treats reordered config keys as unchanged', () => {
  const plan = importPlan({
    plugins: [{ name: 'alpha', version: '1.0.0', config: { deep: { y: 2, x: 1 }, mode: 'a' } }],
  }, current)
  assert.equal(plan.changed.length, 0)
  assert.equal(plan.unchanged.includes('alpha'), true)
})

test('importPlan reports changed enabled and config with a change list', () => {
  const plan = importPlan({
    plugins: [{ name: 'beta', version: '0.1.0', enabled: false, config: { mode: 'b' } }],
  }, current)
  assert.equal(plan.changed.length, 1)
  assert.deepEqual(plan.changed[0].changes, ['enabled', 'config'])
  assert.equal(plan.changed[0].from.enabled, true)
  assert.equal(plan.changed[0].to.enabled, false)
  assert.equal(plan.added.length, 0)
})

test('importPlan reports version mismatches as conflicts, not changes', () => {
  const plan = importPlan({
    plugins: [{ name: 'beta', version: '0.2.0', enabled: false }],
  }, current)
  assert.equal(plan.conflict.length, 1)
  assert.deepEqual(plan.conflict[0], {
    name: 'beta',
    currentVersion: '0.1.0',
    importVersion: '0.2.0',
  })
  assert.equal(plan.changed.length, 0)
  assert.equal(plan.unchanged.includes('beta'), false)
})

test('importPlan reports settings changes', () => {
  const plan = importPlan({ plugins: [], settings: { theme: 'light' } }, current)
  assert.equal(plan.settings.changed, true)
  assert.deepEqual(plan.settings.from, current.settings)
  assert.deepEqual(plan.settings.to, { theme: 'light' })
  assert.deepEqual(plan.summary, {
    added: 0,
    removed: 3,
    changed: 0,
    conflict: 0,
    unchanged: 0,
  })
})

test('applyPlan adds, removes, and updates while keeping conflicts at current version', () => {
  const exported = {
    version: 1,
    plugins: [
      { name: 'alpha', version: '1.0.0', enabled: false, config: { mode: 'a', deep: { x: 1, y: 2 } } },
      { name: 'new', version: '1.0.0', config: {} },
      { name: 'beta', version: '9.9.9' },
    ],
    settings: { theme: 'light' },
  }
  const merged = applyPlan(current, importPlan(exported, current))
  assert.deepEqual(merged.plugins.map((plugin) => plugin.name), ['alpha', 'beta', 'new'])
  assert.equal(merged.plugins[0].enabled, false)
  assert.equal(merged.plugins[1].version, '0.1.0')
  assert.deepEqual(merged.settings, { theme: 'light' })
})

test('planning and applying do not mutate their inputs', () => {
  const exported = { plugins: [{ name: 'alpha', version: '1.0.0', enabled: false }], settings: { theme: 'light' } }
  const beforeCurrent = JSON.stringify(current)
  const beforeExported = JSON.stringify(exported)
  const plan = importPlan(exported, current)
  applyPlan(current, plan)
  assert.equal(JSON.stringify(current), beforeCurrent)
  assert.equal(JSON.stringify(exported), beforeExported)
})
