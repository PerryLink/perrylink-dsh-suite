import test from 'node:test'
import assert from 'node:assert/strict'
import {
  evaluateApproval,
  normalizeRequest,
  normalizeRules,
  ruleMatches,
  toolMatches,
  validateRules,
} from '../lib/logic.js'

const rules = {
  rules: [
    { id: 'allow-read', tool: 'read_*', action: 'allow', reason: 'reads are safe' },
    { id: 'ask-write', tool: 'write_*', action: 'ask', reason: 'writes need review' },
    { id: 'deny-shell', tool: 'shell_run', risk: 'high', action: 'deny', reason: 'no shell in prod' },
    { id: 'ask-large', tool: 'pay_*', amountOver: 1000, action: 'ask', reason: 'large payment' },
  ],
}

test('deny wins over ask and allow', () => {
  const result = evaluateApproval({
    rules: [
      { id: 'allow', tool: '*', action: 'allow', reason: 'allow all' },
      { id: 'ask', tool: 'shell_run', action: 'ask', reason: 'ask shell' },
      { id: 'deny', tool: 'shell_run', action: 'deny', reason: 'deny shell' },
    ],
  }, { tool: 'shell_run', risk: 'high' })
  assert.equal(result.action, 'deny')
  assert.equal(result.matchedRuleId, 'deny')
  assert.equal(result.reason, 'deny shell')
  assert.deepEqual(result.matched.map((item) => item.id), ['allow', 'ask', 'deny'])
  assert.equal(result.defaultApplied, false)
})

test('ask wins over allow', () => {
  const result = evaluateApproval({
    rules: [
      { id: 'allow', tool: 'write_file', action: 'allow' },
      { id: 'ask', tool: 'write_*', action: 'ask' },
    ],
  }, { tool: 'write_file' })
  assert.equal(result.action, 'ask')
  assert.equal(result.matchedRuleId, 'ask')
})

test('no matching rule defaults to ask', () => {
  const result = evaluateApproval(rules, { tool: 'network_fetch' })
  assert.equal(result.action, 'ask')
  assert.equal(result.matchedRuleId, '')
  assert.equal(result.defaultApplied, true)
  assert.deepEqual(result.matched, [])
  assert.match(result.reason, /no matching rule/i)
})

test('tool glob matching is anchored and case-insensitive', () => {
  assert.equal(toolMatches('read_*', 'read_file'), true)
  assert.equal(toolMatches('read_*', 'file_read'), false)
  assert.equal(toolMatches('*', 'anything'), true)
  assert.equal(toolMatches('READ_FILE', 'read_file'), true)
  assert.equal(toolMatches('read_?ile', 'read_file'), true)
})

test('risk is a minimum threshold', () => {
  const rule = normalizeRules({ rules: [{ id: 'high', risk: 'high', action: 'deny' }] }).rules[0]
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'x', risk: 'critical' })), true)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'x', risk: 'high' })), true)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'x', risk: 'medium' })), false)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'x' })), false)
})

test('amountOver requires a strictly larger finite amount', () => {
  const rule = normalizeRules({ rules: [{ id: 'big', amountOver: 100, action: 'ask' }] }).rules[0]
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'pay', amount: 101 })), true)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'pay', amount: 100 })), false)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'pay' })), false)
  assert.equal(ruleMatches(rule, normalizeRequest({ tool: 'pay', amount: '250' })), true)
})

test('validateRules accepts a well-formed rule set', () => {
  const result = validateRules(rules)
  assert.equal(result.valid, true)
  assert.equal(result.count, 4)
  assert.deepEqual(result.errors, [])
})

test('validateRules reports missing and duplicate ids', () => {
  const result = validateRules({
    rules: [
      { action: 'allow' },
      { id: 'dup', action: 'allow' },
      { id: 'dup', action: 'deny' },
    ],
  })
  assert.equal(result.valid, false)
  assert.equal(result.errors.some((item) => item.code === 'missing-id'), true)
  assert.equal(result.errors.some((item) => item.code === 'duplicate-id' && item.ruleId === 'dup'), true)
})

test('validateRules reports invalid action, risk, tool, and amount', () => {
  const result = validateRules({
    rules: [
      null,
      { id: 'a', action: 'denny' },
      { id: 'b', action: 'ask', risk: 'urgent' },
      { id: 'c', action: 'ask', tool: 42 },
      { id: 'd', action: 'ask', amountOver: -5 },
    ],
  })
  assert.equal(result.valid, false)
  assert.deepEqual(
    result.errors.map((item) => item.code).sort(),
    ['invalid-action', 'invalid-amount', 'invalid-risk', 'invalid-rule', 'invalid-tool'],
  )
})

test('validateRules treats empty rules as a warning and malformed input as an error', () => {
  const empty = validateRules({ rules: [] })
  assert.equal(empty.valid, true)
  assert.equal(empty.warnings[0].code, 'empty-rules')

  assert.equal(validateRules(null).valid, false)
  assert.equal(validateRules({ rules: 'nope' }).errors[0].code, 'invalid-rules')
})

test('rule normalization and evaluation are defensive', () => {
  const normalized = normalizeRules({
    rules: [
      { id: 'x', tool: 42, risk: 'urgent', amountOver: 'NaN', action: 'explode' },
      null,
      { id: 'ok', action: 'allow' },
    ],
  })
  assert.equal(normalized.rules.length, 2)
  assert.equal(normalized.rules[0].tool, '*')
  assert.equal(normalized.rules[0].action, 'invalid')
  assert.equal(normalized.rules[0].amountOver, null)
  assert.equal(evaluateApproval(null, null).action, 'ask')
  assert.equal(evaluateApproval([], { tool: 'anything' }).action, 'ask')
})
