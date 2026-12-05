import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkGrant,
  normalizeChecklist,
  sumRule,
} from '../lib/logic.js'

const checklist = {
  id: 'test-checklist',
  name: 'Test checklist',
  version: '0.1.0',
  rules: [
    { id: 'S1', type: 'section', section: '立项依据', aliases: ['研究背景'], minChars: 10, severity: 'high', message: 'missing rationale' },
    { id: 'S2', type: 'section', section: '研究内容', minChars: 5, severity: 'high', message: 'missing content' },
    { id: 'R1', type: 'regex', mode: 'required', pattern: '伦理审查', severity: 'high', message: 'missing ethics' },
    { id: 'R2', type: 'regex', mode: 'forbidden', pattern: 'TODO', severity: 'medium', message: 'placeholder found' },
    { id: 'B1', type: 'sum', itemsField: 'budget.items', totalField: 'budget.total', amountKeys: ['amount'], tolerance: 0.01, severity: 'high', message: 'budget mismatch' },
  ],
}

const goodText = [
  '# 立项依据',
  '本项目围绕关键科学问题开展系统研究，具有重要的理论与应用价值。',
  '## 研究内容',
  '研究内容包括三项任务与一条技术路线。',
  '伦理审查已通过。',
].join('\n')

test('section rules accept a present section and report a missing one', () => {
  const present = checkGrant({ text: goodText }, checklist)
  assert.equal(present.findings.some((finding) => finding.ruleId === 'S1'), false)
  assert.equal(present.findings.some((finding) => finding.ruleId === 'S2'), false)

  const missing = checkGrant({ text: '# 立项依据\n本项目围绕关键科学问题开展系统研究，内容充分。' }, checklist)
  const finding = missing.findings.find((item) => item.ruleId === 'S2')
  assert.equal(finding.status, 'missing')
  assert.equal(finding.section, '研究内容')
})

test('section rule flags a too-short body', () => {
  const result = checkGrant({ text: '# 立项依据\n太短' }, checklist)
  const finding = result.findings.find((item) => item.ruleId === 'S1')
  assert.equal(finding.status, 'too-short')
  assert.equal(finding.minChars, 10)
  assert.equal(finding.length, 2)
})

test('section rule accepts an inline heading with body text on the same line', () => {
  const result = checkGrant({ text: '立项依据：本项目围绕关键科学问题开展系统研究。' }, checklist)
  assert.equal(result.findings.some((item) => item.ruleId === 'S1'), false)
})

test('regex rules report required misses and forbidden matches with line numbers', () => {
  const result = checkGrant({ text: '第一行\nTODO 补充数据' }, checklist)
  assert.equal(result.findings.find((item) => item.ruleId === 'R1').status, 'missing-required')
  const forbidden = result.findings.find((item) => item.ruleId === 'R2')
  assert.equal(forbidden.status, 'forbidden-match')
  assert.equal(forbidden.line, 2)

  const clean = checkGrant({ text: '伦理审查已通过，材料齐全。' }, checklist)
  assert.equal(clean.findings.some((item) => item.ruleId === 'R1'), false)
  assert.equal(clean.findings.some((item) => item.ruleId === 'R2'), false)
})

test('sumRule accepts a balanced budget and reports a mismatch', () => {
  const rule = { id: 'B1', type: 'sum', itemsField: 'budget.items', totalField: 'budget.total', amountKeys: ['amount'], tolerance: 0.01, message: 'budget mismatch' }
  const balanced = { budget: { items: [{ amount: 30000 }, { amount: 20000 }], total: 50000 } }
  assert.deepEqual(sumRule(rule, balanced), [])

  const tilted = { budget: { items: [{ amount: 30000 }, { amount: 20000 }], total: 40000 } }
  const finding = sumRule(rule, tilted)[0]
  assert.equal(finding.status, 'mismatch')
  assert.equal(finding.sum, 50000)
  assert.equal(finding.total, 40000)
  assert.equal(finding.difference, 10000)
})

test('sumRule reports missing or unusable budget data without throwing', () => {
  const rule = { id: 'B1', type: 'sum', message: 'budget mismatch' }
  assert.equal(sumRule(rule, undefined)[0].status, 'no-data')
  assert.equal(sumRule(rule, { budget: { items: [{ amount: 1 }] } })[0].status, 'missing-total')
  assert.equal(sumRule(rule, { budget: { total: 1 } })[0].status, 'missing-items')
  assert.equal(sumRule(rule, { budget: { items: [{ amount: 'x' }], total: 1 } })[0].status, 'invalid-items')
  assert.equal(sumRule(undefined, {})[0].status, 'rule-error')
})

test('checkGrant counts passed, failed, skipped, and scores verifiable rules', () => {
  const good = checkGrant({ text: goodText }, checklist)
  assert.equal(good.summary.rules, 5)
  assert.equal(good.summary.failed, 0)
  assert.equal(good.summary.skipped, 1)
  assert.equal(good.summary.passed, 4)
  assert.equal(good.summary.score, 100)
  assert.equal(good.summary.info, 1)

  const bad = checkGrant({ text: '无关内容' }, checklist)
  assert.equal(bad.summary.failed, 3)
  assert.equal(bad.summary.skipped, 1)
  assert.equal(bad.summary.passed, 1)
  assert.equal(bad.summary.score, 25)
})

test('normalizeChecklist fills defaults and an invalid regex becomes a finding', () => {
  const normalized = normalizeChecklist({
    rules: [null, { type: 'bogus', severity: 'bogus', mode: 'bogus', minChars: -5, tolerance: -1 }],
  })
  assert.equal(normalized.id, 'unnamed-checklist')
  assert.equal(normalized.rules.length, 1)
  assert.equal(normalized.rules[0].id, 'G-1')
  assert.equal(normalized.rules[0].type, 'section')
  assert.equal(normalized.rules[0].severity, 'medium')
  assert.equal(normalized.rules[0].mode, 'required')
  assert.equal(normalized.rules[0].minChars, 0)
  assert.equal(normalized.rules[0].tolerance, 0.01)

  const broken = checkGrant({ text: 'x' }, { rules: [{ id: 'X', type: 'regex', pattern: '(' }] })
  assert.equal(broken.findings[0].status, 'rule-error')
})
