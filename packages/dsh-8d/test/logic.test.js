import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkEightD,
  normalizeEightD,
  parseEightDText,
  stepGuide,
  template,
} from '../lib/logic.js'

const complete = {
  d1: '成立跨部门团队，组长为张三，成员来自质量、生产、工程部门，已明确分工与职责。',
  d2: '2026-01-05 在 A 产线发现外观不良，不良率 2.3%，共 120 件，客户投诉批次 L-2026-01，影响交付。',
  d3: '立即实施临时围堵措施，隔离库存与在制品共 300 件，暂停出货并通知客户，责任人为李四，完成日期 2026-01-06。',
  d4: '用 5Why 与鱼骨图分析，确认根本原因为来料硬度超差，已复现验证，并检查逃逸点为何未检出。',
  d5: '制定永久纠正措施：更换供应商并加严检验，评估备选方案与风险，责任人王五，完成日期 2026-02-01。',
  d6: '已实施新检验标准，验证连续三批合格，效果数据不良率降至 0.1%，问题关闭。',
  d7: '更新控制计划与 FMEA 文件，将经验横向展开到类似产品线，预防再发。',
  d8: '团队获得表彰与祝贺，项目正式关闭，总结经验教训，感谢全体成员。',
}

test('a complete report passes all eight steps', () => {
  const result = checkEightD(complete)
  assert.equal(result.findings.length, 0)
  assert.equal(result.summary.pass, 8)
  assert.equal(result.summary.missing, 0)
  assert.equal(result.summary.score, 100)
  assert.equal(result.summary.ready, true)
})

test('a missing discipline is a high finding and lowers the score', () => {
  const result = checkEightD({ ...complete, d7: '' })
  const finding = result.findings.find((item) => item.kind === 'missing-step')
  assert.equal(finding.step, 'D7')
  assert.equal(finding.severity, 'high')
  assert.equal(result.summary.missing, 1)
  assert.equal(result.summary.pass, 7)
  assert.equal(result.summary.score, 88)
  assert.equal(result.summary.ready, false)
  assert.deepEqual(result.summary.missingSteps, ['D7'])
})

test('a thin root-cause section is partial with specific missing elements', () => {
  const result = checkEightD({ ...complete, d4: '根本原因可能是来料硬度问题。' })
  const d4 = result.steps.find((step) => step.step === 'D4')
  assert.equal(d4.status, 'partial')
  assert.equal(d4.presentElements.includes('根本原因'), true)
  assert.equal(d4.missingElements.includes('分析方法'), true)
  assert.equal(d4.missingElements.includes('原因验证/复现'), true)
  assert.equal(result.findings.some((item) => item.step === 'D4' && item.element === 'method'), true)
  assert.equal(result.summary.partial, 1)
  assert.equal(result.summary.score, 94)
})

test('plain text with D1–D8 headings is parsed', () => {
  const text = [
    'D1 成立团队', complete.d1,
    'D2 问题描述', complete.d2,
    'D3 临时围堵措施', complete.d3,
    'D4 根本原因分析', complete.d4,
    'D5 永久纠正措施', complete.d5,
    'D6 实施并验证', complete.d6,
    'D7 预防再发', complete.d7,
    'D8 团队认可', complete.d8,
  ].join('\n')
  const steps = normalizeEightD(text)
  assert.equal(steps.d1.includes('跨部门'), true)
  assert.equal(steps.d8.includes('表彰'), true)
  assert.equal(checkEightD(text).summary.pass, 8)

  const parsed = parseEightDText('**D1:** 团队与组长\n成员分工\nD-2: 问题描述')
  assert.equal(parsed.d1.includes('成员分工'), true)
  assert.equal(parsed.d2, '问题描述')
})

test('object values are flattened and alternate keys are accepted', () => {
  const steps = normalizeEightD({
    D1: { team: ['质量', '生产'], leader: '张三', members: '李四', roles: '分工' },
    'step-2': '问题描述与不良率',
  })
  assert.equal(steps.d1.includes('leader: 张三'), true)
  assert.equal(steps.d1.includes('质量'), true)
  assert.equal(steps.d2, '问题描述与不良率')
})

test('malformed or empty input yields eight missing steps without throwing', () => {
  const result = checkEightD(null)
  assert.equal(result.findings.length, 8)
  assert.equal(result.summary.missing, 8)
  assert.equal(result.summary.score, 0)
  assert.equal(result.summary.ready, false)
  assert.equal(result.summary.high, 8)
  assert.deepEqual(result.summary.missingSteps, ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'])

  assert.deepEqual(normalizeEightD(42), { d1: '', d2: '', d3: '', d4: '', d5: '', d6: '', d7: '', d8: '' })
})

test('a short but keyword-complete step is marked partial', () => {
  const result = checkEightD({ ...complete, d1: '团队组长成员分工' })
  const d1 = result.steps.find((step) => step.step === 'D1')
  assert.equal(d1.status, 'partial')
  assert.equal(result.findings.some((item) => item.kind === 'too-brief' && item.step === 'D1'), true)
})

test('template covers every discipline and stepGuide lists key elements', () => {
  const text = template()
  for (const step of ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8']) {
    assert.equal(text.includes(`## ${step} `), true)
  }
  assert.equal(text.includes('根本原因'), true)

  const guide = stepGuide()
  assert.equal(guide.length, 8)
  assert.equal(guide[0].elements.length, 4)
  assert.equal(guide[3].step, 'D4')
})

test('summary severity counts match findings', () => {
  const result = checkEightD({ d1: '团队组长成员分工', d2: '', d3: '', d4: '', d5: '', d6: '', d7: '', d8: '' })
  const counted = { high: 0, medium: 0, low: 0 }
  for (const finding of result.findings) counted[finding.severity] += 1
  assert.equal(result.summary.high, counted.high)
  assert.equal(result.summary.medium, counted.medium)
  assert.equal(result.summary.low, counted.low)
  assert.equal(result.summary.findings, result.findings.length)
})
