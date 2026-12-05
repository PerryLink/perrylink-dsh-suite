import test from 'node:test'
import assert from 'node:assert/strict'
import { checkTrial, describeDocument, summarizeTrial } from '../lib/logic.js'

const AS_OF = '2026-01-01T00:00:00.000Z'
const ALL_PRESENT = {
  protocol: true,
  icf: true,
  aeLog: true,
  consent: true,
  monitoring: true,
  deviation: true,
}

test('an empty trial reports six missing documents and a blocking pre-check', () => {
  const result = checkTrial({}, { asOf: AS_OF })
  assert.equal(result.summary.documents, 6)
  assert.equal(result.summary.present, 0)
  assert.equal(result.summary.missing, 6)
  assert.equal(result.summary.completeness, 0)
  assert.equal(result.summary.precheckClear, false)
  assert.equal(result.findings.filter((finding) => finding.kind === 'missing-document').length, 6)
  assert.match(result.disclaimer, /not a GCP compliance conclusion/)
})

test('booleans mark documents present and a full set is pre-check clear', () => {
  const result = checkTrial({ trialId: 'T-1', ...ALL_PRESENT }, { asOf: AS_OF })
  assert.equal(result.trialId, 'T-1')
  assert.equal(result.summary.present, 6)
  assert.equal(result.summary.completeness, 100)
  assert.equal(result.summary.precheckClear, true)
  assert.equal(result.findings.length, 0)
})

test('paths and summaries both count as present; path-only records stay unverified', () => {
  const result = checkTrial({
    docs: {
      protocol: '/trials/T-1/protocol.pdf',
      icf: 'ICF v2 summary',
      consent: { signed: true, signedAt: '2025-01-01' },
      aeLog: { path: 'safety/ae.csv' },
      monitoring: { summary: 'Q1 visit completed' },
      deviation: true,
    },
    trialId: 'T-2',
  }, { asOf: AS_OF })
  assert.equal(result.summary.present, 6)
  assert.equal(result.trialId, 'T-2')
  assert.equal(result.findings.filter((finding) => finding.kind === 'unverified-document').length, 2)
})

test('consent must be signed and signed consent needs a date', () => {
  const unsigned = checkTrial({ ...ALL_PRESENT, consent: { signed: false } }, { asOf: AS_OF })
  assert.equal(unsigned.findings.some((finding) => finding.kind === 'consent-not-signed'), true)
  const undated = checkTrial({ ...ALL_PRESENT, consent: { signed: true } }, { asOf: AS_OF })
  assert.equal(undated.findings.some((finding) => finding.kind === 'missing-item' && finding.document === 'consent'), true)
})

test('invalid and future dates are flagged', () => {
  const result = checkTrial({
    ...ALL_PRESENT,
    protocol: { approvedAt: 'not-a-date' },
    consent: { signed: true, signedAt: '2027-01-01' },
  }, { asOf: AS_OF })
  assert.equal(result.findings.some((finding) => finding.kind === 'invalid-date' && finding.document === 'protocol'), true)
  assert.equal(result.findings.some((finding) => finding.kind === 'future-date' && finding.document === 'consent'), true)
})

test('date-order checks cover approval, visits, and consent before the ICF version', () => {
  const result = checkTrial({
    ...ALL_PRESENT,
    icf: { versionDate: '2025-06-01', approvedAt: '2025-05-01' },
    consent: { signed: true, signedAt: '2025-01-01' },
    monitoring: { lastVisitAt: '2025-03-01', nextVisitAt: '2025-02-01' },
  }, { asOf: AS_OF })
  const kinds = result.findings.filter((finding) => finding.kind === 'date-order')
  assert.equal(kinds.some((finding) => finding.document === 'icf'), true)
  assert.equal(kinds.some((finding) => finding.document === 'monitoring'), true)
  assert.equal(kinds.some((finding) => finding.document === 'consent' && finding.severity === 'high'), true)
})

test('adverse event checks cover incomplete, serious, and reporting-order cases', () => {
  const result = checkTrial({
    ...ALL_PRESENT,
    aeLog: {
      events: [
        { date: '2025-01-01' },
        { term: 'Rash', date: '2025-02-01', serious: true },
        { term: 'Fall', date: '2025-03-01', reportedAt: '2025-02-01' },
      ],
    },
  }, { asOf: AS_OF })
  assert.equal(result.findings.some((finding) => finding.kind === 'ae-event-incomplete' && finding.field === 'term'), true)
  assert.equal(result.findings.some((finding) => finding.kind === 'missing-item' && finding.field === 'reportedAt'), true)
  assert.equal(result.findings.some((finding) => finding.kind === 'date-order' && finding.eventIndex === 3), true)
})

test('open deviations and overdue monitoring visits are surfaced', () => {
  const result = checkTrial({
    ...ALL_PRESENT,
    deviation: { items: [{ status: 'open' }, { status: 'closed' }] },
    monitoring: { nextVisitAt: '2025-12-01' },
  }, { asOf: AS_OF })
  assert.equal(result.findings.some((finding) => finding.kind === 'open-deviations' && finding.open === 1), true)
  assert.equal(result.findings.some((finding) => finding.kind === 'visit-overdue'), true)
})

test('describeDocument normalizes booleans, strings, lists, and empty objects', () => {
  assert.deepEqual(describeDocument(true), { present: true, kind: 'flag' })
  assert.deepEqual(describeDocument('  '), { present: false, kind: 'empty' })
  assert.deepEqual(describeDocument('protocol.pdf'), { present: true, kind: 'path' })
  assert.deepEqual(describeDocument(['a']), { present: true, kind: 'list' })
  assert.equal(describeDocument({}).present, false)
  assert.equal(describeDocument({ present: true }).present, true)
})

test('summarizeTrial reports completeness, missing documents, and counts', () => {
  const summary = summarizeTrial({
    protocol: true,
    icf: true,
    aeLog: false,
    consent: true,
    monitoring: 'monitoring plan',
    deviation: true,
  }, { asOf: AS_OF })
  assert.equal(summary.total, 6)
  assert.equal(summary.present, 5)
  assert.equal(summary.missing, 1)
  assert.equal(summary.completeness, 83)
  assert.deepEqual(summary.missingDocs.map((document) => document.key), ['aeLog'])
  assert.equal(summary.findings.high >= 1, true)
  assert.equal(summary.precheckClear, false)
  assert.match(summary.disclaimer, /pre-check only/)
})
