import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assessPrivacy,
  checklist,
  normalizeConsent,
  normalizeCrossBorder,
  normalizePrivacyInput,
  sensitiveCategoriesOf,
} from '../lib/logic.js'

test('a well-controlled plan scores 100 with no high findings', () => {
  const result = assessPrivacy({
    dataTypes: ['姓名', '邮箱', '订单号'],
    purpose: '履行买卖合同并处理售后请求',
    retentionDays: 365,
    crossBorder: false,
    consent: { level: 'explicit', evidence: 'opt-in 2026-01-01 v3' },
    thirdParties: [{ name: '物流供应商', dpa: true }],
    dpia: true,
  })
  assert.equal(result.risk, 'low')
  assert.equal(result.score, 100)
  assert.equal(result.findings.length, 0)
  assert.equal(result.summary.high, 0)
})

test('sensitive data without separate consent is a high finding', () => {
  const result = assessPrivacy({
    dataTypes: ['人脸模板', '病历', '银行卡'],
    purpose: '门禁通行与健康档案管理',
    retentionDays: 365,
    crossBorder: false,
    consent: 'implied',
    thirdParties: [],
  })
  const finding = result.findings.find((item) => item.id === 'sensitive-consent')
  assert.equal(finding.level, 'high')
  assert.equal(result.risk, 'high')
  assert.equal(result.missingControls.some((item) => item.id === 'separate-consent'), true)
})

test('cross-border transfer requires a destination list and a recognised mechanism', () => {
  const result = assessPrivacy({
    dataTypes: ['姓名', '邮箱'],
    purpose: '集团统一客户支持',
    retentionDays: 180,
    crossBorder: { countries: [], mechanism: '' },
    consent: 'written',
    thirdParties: [],
  })
  assert.equal(result.findings.some((item) => item.id === 'cross-border-destinations'), true)
  assert.equal(result.findings.some((item) => item.id === 'cross-border-mechanism'), true)
  assert.equal(result.summary.crossBorderMechanism, 'none')

  const fixed = assessPrivacy({
    dataTypes: ['姓名', '邮箱'],
    purpose: '集团统一客户支持',
    retentionDays: 180,
    crossBorder: { countries: ['SG'], mechanism: '标准合同 SCC' },
    consent: 'written',
    thirdParties: [],
  })
  assert.equal(fixed.findings.some((item) => item.id.startsWith('cross-border')), false)
  assert.equal(fixed.summary.crossBorderMechanism, 'scc')
})

test('missing purpose and retention are high findings', () => {
  const result = assessPrivacy({ dataTypes: ['邮箱'] })
  assert.equal(result.findings.some((item) => item.id === 'purpose-missing'), true)
  assert.equal(result.findings.some((item) => item.id === 'retention-missing'), true)
  assert.equal(result.findings.some((item) => item.id === 'consent-missing'), true)
  assert.equal(result.summary.retentionDays, null)
  assert.equal(result.risk, 'high')
})

test('malformed input is normalised instead of throwing', () => {
  const result = assessPrivacy(null)
  assert.equal(result.risk, 'high')
  assert.equal(result.findings.some((item) => item.id === 'data-types-missing'), true)
  assert.equal(Array.isArray(result.recommendations), true)
  assert.equal(result.recommendations.length > 0, true)

  const normalized = normalizePrivacyInput({ dataTypes: '邮箱, 邮箱，手机号', retentionDays: -3, consent: 'nope' })
  assert.deepEqual(normalized.dataTypes, ['邮箱', '手机号'])
  assert.equal(normalized.retentionDays, null)
  assert.equal(normalized.consent.level, 'unknown')
})

test('consent and cross-border helpers map common aliases', () => {
  assert.equal(normalizeConsent(true).level, 'explicit')
  assert.equal(normalizeConsent('书面').level, 'written')
  assert.equal(normalizeConsent('implicit').level, 'implied')
  assert.equal(normalizeConsent(false).level, 'none')
  assert.equal(normalizeCrossBorder({ countries: 'SG, US', mechanism: '安全评估' }).mechanismType, 'assessment')
  assert.equal(normalizeCrossBorder(false).required, false)
  assert.equal(normalizeCrossBorder('SCC').required, true)
})

test('sensitive categories are detected from Chinese and English names', () => {
  const categories = sensitiveCategoriesOf(['身份证号', 'health data', 'GPS 轨迹', '邮箱'])
  assert.deepEqual(categories.map((item) => item.id).sort(), ['health', 'location', 'specific-identity'])
  assert.equal(sensitiveCategoriesOf(['姓名', '邮箱']).length, 0)
})

test('third parties without a DPA and triggered DPIA add controls', () => {
  const result = assessPrivacy({
    dataTypes: ['姓名', '手机号'],
    purpose: '客户关系管理',
    retentionDays: 730,
    crossBorder: false,
    consent: 'explicit',
    thirdParties: ['短信服务商', { name: '数据分析商', dpa: false }],
  })
  assert.equal(result.findings.some((item) => item.id === 'third-party-agreement'), true)
  assert.equal(result.findings.some((item) => item.id === 'dpia-missing'), true)
  assert.equal(result.missingControls.some((item) => item.id === 'third-party-dpa'), true)
  assert.equal(result.missingControls.some((item) => item.id === 'dpia-record'), true)
})

test('the checklist returns exactly eight items with evidence and basis', () => {
  const items = checklist()
  assert.equal(items.length, 8)
  assert.equal(new Set(items.map((item) => item.id)).size, 8)
  for (const item of items) {
    assert.equal(typeof item.title, 'string')
    assert.equal(item.evidence.length > 0, true)
    assert.equal(item.basis.includes('PIPL'), true)
  }
})
