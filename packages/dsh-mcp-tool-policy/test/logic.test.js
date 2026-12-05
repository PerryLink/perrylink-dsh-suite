import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkMcpTool,
  normalizeAction,
  normalizePolicy,
  normalizeRules,
  ruleMatches,
  validateRules,
} from '../lib/logic.js'

const policy = {
  default: 'ask',
  rules: [
    { id: 'read-fs', server: 'filesystem', tool: 'read_file', action: 'allow', reason: 'workspace read' },
    { id: 'all-shell', server: 'shell', action: 'ask', reason: 'shell needs review' },
    { id: 'deny-secret', server: '*', tool: 'read_secret', action: 'deny', reason: 'secrets are forbidden' },
    { id: 'write-fs', server: 'filesystem', tool: 'write_file', action: 'deny', reason: 'no writes' },
  ],
}

test('checkMcpTool matches an exact server and tool allow rule', () => {
  const result = checkMcpTool(policy, { server: 'filesystem', tool: 'read_file' })
  assert.equal(result.action, 'allow')
  assert.deepEqual(result.matchedIds, ['read-fs'])
  assert.equal(result.reason, 'workspace read')
  assert.equal(result.defaultUsed, false)
})

test('a server-wide rule without tool matches every tool on that server', () => {
  const result = checkMcpTool(policy, { server: 'shell', tool: 'run' })
  assert.equal(result.action, 'ask')
  assert.deepEqual(result.matchedIds, ['all-shell'])
})

test('wildcard server and tool rules match any target', () => {
  assert.equal(checkMcpTool(policy, { server: 'anything', tool: 'read_secret' }).action, 'deny')
  const wildcard = normalizePolicy({ rules: [{ id: 'all', server: '*', action: 'allow' }] })
  assert.equal(checkMcpTool(wildcard, { server: 'x', tool: 'y' }).action, 'allow')
})

test('deny wins over ask and allow when several rules match', () => {
  const result = checkMcpTool({
    rules: [
      { id: 'allow-all', server: '*', tool: '*', action: 'allow' },
      { id: 'ask-one', server: 'db', tool: 'query', action: 'ask' },
      { id: 'deny-one', server: 'db', tool: 'query', action: 'deny' },
    ],
  }, { server: 'db', tool: 'query' })
  assert.equal(result.action, 'deny')
  assert.deepEqual(result.matchedIds, ['allow-all', 'ask-one', 'deny-one'])
  assert.equal(result.reason, 'matched rule deny-one')
})

test('ask wins over allow when both match', () => {
  const result = checkMcpTool({
    default: 'deny',
    rules: [
      { id: 'allow-all', server: '*', action: 'allow' },
      { id: 'ask-db', server: 'db', action: 'ask', reason: 'review db' },
    ],
  }, { server: 'db', tool: 'query' })
  assert.equal(result.action, 'ask')
  assert.equal(result.reason, 'review db')
  assert.equal(result.defaultAction, 'deny')
})

test('no match uses the configured default, and ask is the default default', () => {
  const asked = checkMcpTool({ rules: [] }, { server: 'x', tool: 'y' })
  assert.equal(asked.action, 'ask')
  assert.equal(asked.defaultUsed, true)
  assert.match(asked.reason, /default is ask/)

  const allowed = checkMcpTool({ default: 'allow', rules: [] }, { server: 'x', tool: 'y' })
  assert.equal(allowed.action, 'allow')
  assert.equal(allowed.defaultAction, 'allow')
})

test('matching is case-insensitive for server and tool', () => {
  const result = checkMcpTool(policy, { server: 'FileSystem', tool: 'READ_FILE' })
  assert.equal(result.action, 'allow')
  assert.equal(ruleMatches(policy.rules[0], { server: 'filesystem', tool: 'read_file' }), true)
})

test('a missing server or tool fails closed with deny', () => {
  const result = checkMcpTool(policy, { server: '', tool: 'read_file' })
  assert.equal(result.action, 'deny')
  assert.equal(result.matched.length, 0)
  assert.match(result.reason, /required/)
})

test('validateRules accepts a well-formed policy', () => {
  const result = validateRules(policy)
  assert.equal(result.valid, true)
  assert.deepEqual(result.errors, [])
  assert.equal(result.rules.length, 4)
  assert.equal(result.defaultAction, 'ask')
})

test('validateRules reports invalid actions, missing servers, and duplicate ids', () => {
  const result = validateRules({
    rules: [
      { id: 'dup', server: '', action: 'allow' },
      { id: 'dup', server: 'shell', action: 'sometimes' },
      { id: 'tool-type', server: 'db', tool: 42, action: 'ask' },
    ],
  })
  assert.equal(result.valid, false)
  const fields = result.errors.map((error) => error.field)
  assert.ok(fields.includes('rules[0].server'))
  assert.ok(fields.includes('rules[1].id'))
  assert.ok(fields.includes('rules[1].action'))
  assert.ok(fields.includes('rules[2].tool'))
})

test('validateRules reports an invalid default and non-array rules', () => {
  const badDefault = validateRules({ default: 'maybe', rules: [] })
  assert.equal(badDefault.valid, false)
  assert.equal(badDefault.errors[0].field, 'default')

  const badRules = validateRules({ rules: 'nope' })
  assert.equal(badRules.valid, false)
  assert.equal(badRules.errors[0].field, 'rules')

  const badPolicy = validateRules('nope')
  assert.equal(badPolicy.valid, false)
  assert.equal(badPolicy.errors[0].field, 'policy')
})

test('validateRules warns for generated ids, empty tool filters, and duplicates', () => {
  const result = validateRules({
    rules: [
      { server: 'fs', action: 'allow' },
      { id: 'empty-tool', server: 'fs', tool: '', action: 'allow' },
      { id: 'again', server: 'fs', action: 'allow', reason: 7 },
      { id: 'again2', server: 'FS', action: 'allow' },
    ],
  })
  assert.equal(result.valid, true)
  const fields = result.warnings.map((warning) => warning.field)
  assert.ok(fields.includes('rules[0].id'))
  assert.ok(fields.includes('rules[1].tool'))
  assert.ok(fields.includes('rules[2].reason'))
  assert.ok(fields.includes('rules[3]'))
})

test('normalizeRules drops invalid entries and fails closed on unknown actions', () => {
  const rules = normalizeRules({
    rules: [
      { id: 'ok', server: 'fs', action: 'allow' },
      { id: 'bad', server: 'fs', action: 'maybe' },
      { id: 'no-server', action: 'allow' },
      'junk',
    ],
  })
  assert.equal(rules.length, 2)
  assert.equal(rules[1].action, 'deny')
  assert.equal(rules[0].tool, '*')
})

test('normalizeAction and normalizePolicy fall back safely', () => {
  assert.equal(normalizeAction('DENY'), 'deny')
  assert.equal(normalizeAction('maybe'), 'ask')
  assert.equal(normalizeAction('maybe', 'deny'), 'deny')
  assert.deepEqual(normalizePolicy(null), { rules: [], default: 'ask' })
  assert.deepEqual(normalizePolicy({ default: 'nope', rules: [] }), { rules: [], default: 'ask' })
})
