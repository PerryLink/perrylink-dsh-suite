import test from 'node:test'
import assert from 'node:assert/strict'
import {
  collectEvidence,
  defaultControls,
  gaps,
  normalizeControls,
  normalizeToken,
  sha256,
  toMarkdown,
} from '../lib/logic.js'

test('defaultControls returns eight controls across SOC2, ISO27001, and MLPS', () => {
  const controls = defaultControls()
  assert.equal(controls.length, 8)
  assert.deepEqual(new Set(controls.map((control) => control.framework)), new Set(['SOC2', 'ISO27001', 'MLPS']))
  for (const control of controls) {
    assert.ok(control.id)
    assert.ok(control.title)
    assert.ok(Array.isArray(control.evidenceTypes))
    assert.ok(control.evidenceTypes.length > 0)
  }
  controls[0].evidenceTypes.push('mutated')
  assert.equal(defaultControls()[0].evidenceTypes.includes('mutated'), false)
})

test('collectEvidence maps record type and action to controls with hashes', () => {
  const controls = [{
    id: 'C1',
    framework: 'SOC2',
    title: 'Access',
    evidenceTypes: ['login_event', 'access_review'],
  }]
  const report = collectEvidence([
    { ts: 't1', type: 'login_event', actor: 'alice' },
    { ts: 't2', action: 'access_review', actor: 'bob' },
    { ts: 't3', type: 'unrelated' },
    null,
  ], controls)
  assert.equal(report.items.length, 2)
  assert.equal(report.recordCount, 3)
  assert.equal(report.controlCount, 1)
  assert.equal(report.malformed, 1)
  assert.equal(report.sha256.length, 64)
  assert.equal(report.items[0].controlId, 'C1')
  assert.equal(report.items[0].evidenceType, 'login_event')
  assert.equal(report.items[0].actor, 'alice')
  assert.equal(report.items[0].sha256.length, 64)
})

test('one record can satisfy several controls and evidence types', () => {
  const controls = [
    { id: 'A', framework: 'SOC2', evidenceTypes: ['login_event'] },
    { id: 'B', framework: 'MLPS', evidenceTypes: ['login_event', 'mfa_event'] },
  ]
  const report = collectEvidence([{ type: 'login_event', evidenceType: 'mfa_event' }], controls)
  assert.equal(report.items.length, 3)
  assert.deepEqual(report.items.map((item) => item.controlId).sort(), ['A', 'B', 'B'])
  assert.equal(report.items.some((item) => item.evidenceType === 'mfa_event'), true)
})

test('collectEvidence is deterministic and changes when evidence changes', () => {
  const controls = [{ id: 'C1', framework: 'SOC2', evidenceTypes: ['login_event'] }]
  const first = collectEvidence([{ type: 'login_event', ts: 't1' }], controls)
  const second = collectEvidence([{ type: 'login_event', ts: 't1' }], controls)
  const third = collectEvidence([{ type: 'login_event', ts: 't2' }], controls)
  assert.equal(first.sha256, second.sha256)
  assert.notEqual(first.sha256, third.sha256)
  assert.equal(first.items[0].sha256, sha256({ type: 'login_event', ts: 't1' }))
})

test('gaps distinguishes covered, partial, and missing controls', () => {
  const controls = [
    { id: 'A', framework: 'SOC2', title: 'A', evidenceTypes: ['login_event'] },
    { id: 'B', framework: 'ISO27001', title: 'B', evidenceTypes: ['login_event', 'access_review'] },
    { id: 'C', framework: 'MLPS', title: 'C', evidenceTypes: ['patch'] },
  ]
  const evidence = collectEvidence([{ type: 'login_event' }], controls)
  const report = gaps(evidence, controls)
  assert.equal(report.total, 3)
  assert.equal(report.covered, 1)
  assert.equal(report.incomplete, 2)
  const partial = report.gaps.find((gap) => gap.id === 'B')
  assert.equal(partial.status, 'partial')
  assert.deepEqual(partial.missingEvidence, ['access_review'])
  assert.equal(report.gaps.find((gap) => gap.id === 'C').status, 'missing')
})

test('gaps accepts an item array and tolerates malformed items', () => {
  const controls = normalizeControls({ controls: [{ id: 'C1', evidenceTypes: ['audit_log'] }] })
  const report = gaps([
    { controlId: 'C1', evidenceType: 'audit_log' },
    null,
    { controlId: 'C1' },
  ], controls)
  assert.equal(report.covered, 1)
  assert.equal(report.incomplete, 0)
  assert.equal(report.evidence, 3)
})

test('normalizeControls handles defaults, wrappers, duplicates, and bad entries', () => {
  assert.equal(normalizeControls().length, 8)
  const controls = normalizeControls({
    controls: [
      { id: 'X', framework: 'SOC2', title: 'X', evidenceTypes: ['a', 'a', ''] },
      { id: 'X', framework: 'SOC2', evidenceTypes: ['b'] },
      'bad',
    ],
  })
  assert.equal(controls.length, 1)
  assert.deepEqual(controls[0].evidenceTypes, ['a'])
  assert.equal(normalizeToken('Access.Review'), 'access_review')
})

test('toMarkdown includes counts, digest, evidence rows, and gaps', () => {
  const controls = [{ id: 'C1', framework: 'SOC2', title: 'Access', evidenceTypes: ['login_event', 'access_review'] }]
  const evidence = collectEvidence([{ type: 'login_event', ts: 't1', actor: 'alice' }], controls)
  const gapReport = gaps(evidence, controls)
  const markdown = toMarkdown({ ...evidence, controls, gaps: gapReport, generatedAt: '2026-12-05T00:00:00Z' })
  assert.match(markdown, /# Compliance evidence pack/)
  assert.match(markdown, /Evidence items: 1/)
  assert.match(markdown, new RegExp(evidence.sha256))
  assert.match(markdown, /\| C1 \| SOC2 \| login_event \|/)
  assert.match(markdown, /## Gaps/)
  assert.match(markdown, /access_review/)
})
