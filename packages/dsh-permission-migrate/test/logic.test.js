import test from 'node:test'
import assert from 'node:assert/strict'
import {
  exportRules,
  migrateSettings,
  parseRule,
  toYaml,
  validateRules,
} from '../lib/logic.js'

const SETTINGS = {
  permissions: {
    allow: ['Bash(npm run test:*)', 'Read(./src/**)'],
    deny: ['Bash(rm -rf:*)'],
    ask: ['WebFetch(domain:example.com)'],
  },
}

test('parseRule extracts tool, pattern, action, and raw text', () => {
  assert.deepEqual(parseRule('Bash(npm run test:*)', 'allow'), {
    action: 'allow',
    tool: 'Bash',
    pattern: 'npm run test:*',
    raw: 'Bash(npm run test:*)',
  })
  assert.deepEqual(parseRule('Read(./src/**)', 'deny'), {
    action: 'deny',
    tool: 'Read',
    pattern: './src/**',
    raw: 'Read(./src/**)',
  })
})

test('a bare tool rule covers the whole tool', () => {
  assert.deepEqual(parseRule('WebFetch', 'ask'), {
    action: 'ask',
    tool: 'WebFetch',
    pattern: '*',
    raw: 'WebFetch',
  })
  assert.equal(parseRule(''), null)
  assert.equal(parseRule('(missing-tool)'), null)
})

test('migrateSettings converts all three action groups', () => {
  const migrated = migrateSettings(SETTINGS)
  assert.equal(migrated.rules.length, 4)
  assert.deepEqual(migrated.byAction, { allow: 2, deny: 1, ask: 1 })
  assert.deepEqual(migrated.warnings, [])
  assert.deepEqual(migrated.rules[0], {
    action: 'allow',
    tool: 'Bash',
    pattern: 'npm run test:*',
    raw: 'Bash(npm run test:*)',
  })
})

test('migrateSettings parses inline JSON settings text', () => {
  const migrated = migrateSettings(JSON.stringify(SETTINGS))
  assert.equal(migrated.rules.length, 4)
  assert.deepEqual(migrated.warnings, [])
})

test('malformed groups and entries become warnings, not throws', () => {
  const migrated = migrateSettings({
    permissions: {
      allow: [42, '', 'Read'],
      deny: 'not-an-array',
    },
  })
  assert.equal(migrated.rules.length, 1)
  assert.equal(migrated.rules[0].tool, 'Read')
  assert.equal(migrated.warnings.length, 3)
})

test('missing or invalid permissions are reported', () => {
  assert.deepEqual(migrateSettings({}).warnings, ['settings.permissions is missing'])
  assert.deepEqual(
    migrateSettings({ permissions: [] }).warnings,
    ['settings.permissions is not an object'],
  )
  assert.equal(migrateSettings(null).rules.length, 0)
})

test('validateRules accepts a clean rule set', () => {
  const migrated = migrateSettings(SETTINGS)
  const result = validateRules(migrated.rules)
  assert.equal(result.total, 4)
  assert.equal(result.valid, true)
  assert.equal(result.errors, 0)
  assert.deepEqual(result.issues, [])
})

test('validateRules reports empty tool and pattern fields', () => {
  const result = validateRules([
    { action: 'allow', tool: '', pattern: '*', raw: '()' },
    { action: 'allow', tool: 'Write', pattern: '', raw: 'Write()' },
  ])
  assert.equal(result.valid, false)
  assert.equal(result.errors, 2)
  assert.equal(result.issues.some((issue) => issue.code === 'empty-tool'), true)
  assert.equal(result.issues.some((issue) => issue.code === 'empty-pattern'), true)
})

test('validateRules flags conflicting actions and duplicate rules', () => {
  const conflict = validateRules([
    { action: 'allow', tool: 'Bash', pattern: 'npm run test:*', raw: 'Bash(npm run test:*)' },
    { action: 'deny', tool: 'Bash', pattern: 'npm run test:*', raw: 'Bash(npm run test:*)' },
  ])
  assert.equal(conflict.valid, false)
  assert.equal(conflict.errors, 1)
  assert.equal(conflict.issues[0].code, 'conflicting-action')

  const duplicate = validateRules([
    { action: 'allow', tool: 'Bash', pattern: 'npm run test:*', raw: 'Bash(npm run test:*)' },
    { action: 'allow', tool: 'bash', pattern: 'npm run test:*', raw: 'Bash(npm run test:*)' },
  ])
  assert.equal(duplicate.valid, true)
  assert.equal(duplicate.warnings, 1)
  assert.equal(duplicate.issues[0].code, 'duplicate-rule')
})

test('validateRules treats non-object entries as errors', () => {
  const result = validateRules([null, { action: 'deny', tool: 'Bash', pattern: '*', raw: 'Bash' }])
  assert.equal(result.valid, false)
  assert.equal(result.issues[0].code, 'invalid-rule')
  assert.equal(result.errors, 1)
})

test('toYaml renders one block per rule and quotes unsafe scalars', () => {
  const yaml = toYaml([
    { action: 'allow', tool: 'Bash', pattern: 'npm run test:*', raw: 'Bash(npm run test:*)' },
  ])
  assert.match(yaml, /^- action: allow$/m)
  assert.match(yaml, /^  tool: Bash$/m)
  assert.match(yaml, /^  pattern: npm run test:\*$/m)
  assert.match(yaml, /^  raw: "Bash\(npm run test:\*\)"$/m)
  assert.equal(toYaml([]), '[]\n')
})

test('exportRules emits parseable JSON or YAML', () => {
  const rules = migrateSettings(SETTINGS).rules
  const payload = JSON.parse(exportRules(rules, 'json'))
  assert.deepEqual(payload.rules, rules)
  assert.match(exportRules(rules, 'yaml'), /^- action: allow$/m)
})
