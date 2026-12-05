import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_RULES,
  normalizeRules,
  redactText,
  scanText,
  summarize,
} from '../lib/logic.js'

test('built-in rules cover the five documented data types in priority order', () => {
  assert.deepEqual(
    DEFAULT_RULES.map((rule) => rule.type),
    ['phone', 'email', 'id_card', 'api_key', 'bank_card'],
  )
})

test('detects a mobile phone number with offsets and match text', () => {
  const text = 'call 13800138000 now'
  const findings = scanText(text)
  assert.equal(findings.length, 1)
  assert.deepEqual(findings[0], {
    type: 'phone',
    severity: 'high',
    start: 5,
    end: 16,
    match: '13800138000',
  })
})

test('detects an email address', () => {
  const text = 'mail alice@example.com.'
  const findings = scanText(text)
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'email')
  assert.equal(findings[0].match, 'alice@example.com')
  assert.equal(findings[0].severity, 'medium')
})

test('detects an 18-character Chinese ID card', () => {
  const findings = scanText('id 11010519491231002X ok')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'id_card')
  assert.equal(findings[0].match, '11010519491231002X')
  assert.equal(findings[0].severity, 'critical')
})

test('detects an API key', () => {
  const findings = scanText('token sk-abcdefghijklmnopqrstuvwx end')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'api_key')
  assert.equal(findings[0].match, 'sk-abcdefghijklmnopqrstuvwx')
})

test('a specific ID-card rule shadows the generic bank-card rule', () => {
  const findings = scanText('110105194912310021')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'id_card')
})

test('detects a standalone bank card number', () => {
  const findings = scanText('card 6222020200112233445')
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'bank_card')
  assert.equal(findings[0].match, '6222020200112233445')
})

test('redaction replaces each finding with a typed marker', () => {
  const text = 'phone 13800138000, mail a@b.com, card 6222020200112233445, key sk-abcdefghijklmnopqrstuvwx'
  assert.equal(
    redactText(text),
    'phone [REDACTED:PHONE], mail [REDACTED:EMAIL], card [REDACTED:BANK_CARD], key [REDACTED:API_KEY]',
  )
})

test('custom rules receive the global flag and find every occurrence', () => {
  const rules = [{ type: 'employee_id', severity: 'low', pattern: 'EMP-\\d{4}' }]
  const findings = scanText('EMP-1000 and EMP-2000', rules)
  assert.equal(findings.length, 2)
  assert.equal(normalizeRules(rules)[0].flags.includes('g'), true)
})

test('invalid and malformed rules are ignored safely', () => {
  const rules = [
    null,
    {},
    { type: 'broken', pattern: '[unclosed' },
    { type: 'ok', severity: 'low', pattern: 'secret' },
  ]
  assert.equal(normalizeRules(rules).length, 1)
  const findings = scanText('a secret', rules)
  assert.equal(findings.length, 1)
  assert.equal(findings[0].type, 'ok')
  assert.deepEqual(scanText('clean text'), [])
  assert.equal(redactText('clean text'), 'clean text')
})

test('summary counts by type and severity and reports the highest severity', () => {
  const findings = scanText('13800138000 a@b.com 13800138001')
  const summary = summarize(findings)
  assert.equal(summary.total, 3)
  assert.deepEqual(summary.byType[0], { type: 'phone', count: 2 })
  assert.equal(summary.bySeverity.high, 2)
  assert.equal(summary.bySeverity.medium, 1)
  assert.equal(summary.highest, 'high')
  assert.equal(summarize([]).highest, 'none')
})
