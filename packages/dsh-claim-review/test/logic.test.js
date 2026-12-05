import test from 'node:test'
import assert from 'node:assert/strict'
import {
  checkClaim,
  normalizeClaim,
  normalizeRules,
  summarizeClaims,
} from '../lib/logic.js'

const goodClaim = {
  id: 'C-001',
  type: 'medical',
  amount: 3200.5,
  documents: [
    'invoice',
    { type: 'diagnosis', name: 'diagnosis report' },
    { code: 'ID' },
  ],
  diagnosis: 'J06.9 acute upper respiratory infection',
  dates: { service: '2026-11-01', submitted: '2026-11-05' },
}

const strictRules = {
  requiredDocuments: ['invoice', 'diagnosis'],
  allowedTypes: ['medical', 'dental'],
  diagnosisPatterns: ['^J06', 'acute'],
  maxAmount: 5000,
  maxSubmissionLagDays: 30,
}

test('clean claim passes every check', () => {
  const result = checkClaim(goodClaim, strictRules)
  assert.deepEqual(result.findings, [])
  assert.equal(result.ok, true)
  assert.equal(result.claimId, 'C-001')
  assert.deepEqual(result.summary, { total: 0, critical: 0, high: 0, medium: 0, low: 0, info: 0 })
})

test('missing required documents are reported one by one', () => {
  const result = checkClaim(goodClaim, { requiredDocuments: ['invoice', 'receipt'] })
  const missing = result.findings.filter((finding) => finding.kind === 'missing-document')
  assert.equal(missing.length, 1)
  assert.equal(missing[0].document, 'receipt')
  assert.equal(missing[0].severity, 'high')
  assert.equal(result.ok, false)
})

test('missing, malformed, low and high amounts are distinguished', () => {
  const invalid = checkClaim({ ...goodClaim, amount: 'not-a-number' }, strictRules)
  assert.equal(invalid.findings.find((finding) => finding.kind === 'invalid-amount').severity, 'high')

  const low = checkClaim({ ...goodClaim, amount: 50 }, { ...strictRules, minAmount: 100 })
  assert.equal(low.findings.find((finding) => finding.kind === 'amount-below-min').minAmount, 100)

  const high = checkClaim({ ...goodClaim, amount: 6000 }, strictRules)
  assert.equal(high.findings.find((finding) => finding.kind === 'amount-above-max').maxAmount, 5000)
})

test('date presence, parseability and service-before-submission are checked', () => {
  const missing = checkClaim({ ...goodClaim, dates: { service: '2026-11-01' } }, strictRules)
  assert.equal(missing.findings.some((finding) => finding.kind === 'missing-date'), true)

  const invalid = checkClaim({ ...goodClaim, dates: { service: '2026-13-01', submitted: '2026-11-05' } }, strictRules)
  assert.equal(invalid.findings.find((finding) => finding.kind === 'invalid-date').field, 'dates.service')

  const reversed = checkClaim({ ...goodClaim, dates: { service: '2026-11-10', submitted: '2026-11-05' } }, strictRules)
  assert.equal(reversed.findings.some((finding) => finding.kind === 'service-after-submission'), true)
})

test('late submission is measured in calendar days against the rule limit', () => {
  const late = checkClaim(
    { ...goodClaim, dates: { service: '2026-01-01', submitted: '2026-03-01' } },
    strictRules,
  )
  const finding = late.findings.find((item) => item.kind === 'late-submission')
  assert.equal(finding.lagDays, 59)
  assert.equal(finding.severity, 'medium')

  const onLimit = checkClaim(
    { ...goodClaim, dates: { service: '2026-01-01', submitted: '2026-01-31' } },
    strictRules,
  )
  assert.equal(onLimit.findings.some((item) => item.kind === 'late-submission'), false)
})

test('diagnosis whitelist and patterns both gate matching', () => {
  const mismatch = checkClaim(
    { ...goodClaim, diagnosis: 'K21 reflux' },
    { ...strictRules, diagnosisWhitelist: ['J06.9'] },
  )
  assert.equal(mismatch.findings.filter((finding) => finding.kind === 'diagnosis-mismatch').length, 2)

  const match = checkClaim(goodClaim, { ...strictRules, diagnosisWhitelist: ['J06.9 acute upper respiratory infection'] })
  assert.equal(match.findings.some((finding) => finding.kind === 'diagnosis-mismatch'), false)

  const missing = checkClaim({ ...goodClaim, diagnosis: '' }, strictRules)
  assert.equal(missing.findings.some((finding) => finding.kind === 'missing-diagnosis'), true)
  assert.equal(checkClaim({ ...goodClaim, diagnosis: '' }, { requireDiagnosis: false }).findings.some((finding) => finding.kind === 'missing-diagnosis'), false)
})

test('an invalid diagnosis pattern is advisory and does not also report a mismatch', () => {
  const result = checkClaim(goodClaim, { diagnosisPatterns: ['('] })
  assert.equal(result.findings.length, 1)
  assert.equal(result.findings[0].kind, 'rule-error')
  assert.equal(result.findings[0].severity, 'low')
  assert.equal(result.ok, true)
})

test('summarizeClaims aggregates amounts, types, duplicates and gaps', () => {
  const summary = summarizeClaims([
    { ...goodClaim, amount: 100 },
    { ...goodClaim, id: 'C-002', amount: 200, documents: [], diagnosis: '', dates: { service: '2026-11-02', submitted: '2026-11-03' } },
    { ...goodClaim, amount: 100 },
    null,
  ])
  assert.equal(summary.count, 4)
  assert.equal(summary.malformed, 1)
  assert.equal(summary.totalAmount, 400)
  assert.equal(summary.averageAmount, 133.33)
  assert.deepEqual(summary.byType, [{ type: 'medical', count: 3, amount: 400 }])
  assert.deepEqual(summary.duplicateIds, ['C-001'])
  assert.equal(summary.missingDocuments, 1)
  assert.equal(summary.missingDates, 0)
  assert.equal(summary.diagnosisMissing, 1)
  assert.deepEqual(summary.dateRange, { from: '2026-11-01', to: '2026-11-05' })
})

test('empty and malformed summaries are safe', () => {
  assert.deepEqual(summarizeClaims(undefined), {
    count: 0,
    malformed: 0,
    totalAmount: 0,
    averageAmount: 0,
    byType: [],
    duplicateIds: [],
    missingDocuments: 0,
    missingDates: 0,
    diagnosisMissing: 0,
    dateRange: { from: null, to: null },
  })
  const result = summarizeClaims(['x', 3])
  assert.equal(result.count, 2)
  assert.equal(result.malformed, 2)
})

test('normalizers apply defaults and defensive coercions', () => {
  assert.deepEqual(normalizeRules(null), {
    requiredDocuments: [],
    allowedTypes: [],
    requireDiagnosis: true,
    diagnosisPatterns: [],
    diagnosisWhitelist: [],
    minAmount: 0,
    maxAmount: 0,
    maxSubmissionLagDays: 0,
  })
  const rules = normalizeRules({
    requiredDocuments: [' a ', 'a', 1],
    maxAmount: '100',
    maxSubmissionLagDays: -1,
    diagnosisPatterns: 'nope',
  })
  assert.deepEqual(rules.requiredDocuments, ['a', '1'])
  assert.equal(rules.maxAmount, 100)
  assert.equal(rules.maxSubmissionLagDays, 0)
  assert.deepEqual(rules.diagnosisPatterns, [])

  const claim = normalizeClaim({ amount: '12.5', documents: ['x', null, { code: 'y' }] })
  assert.equal(claim.amount, 12.5)
  assert.equal(claim.documents.length, 2)
  assert.equal(claim.dates.service, '')
  assert.equal(normalizeClaim(null).id, '')
})
