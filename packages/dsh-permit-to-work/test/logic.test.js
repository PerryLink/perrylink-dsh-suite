import test from 'node:test'
import assert from 'node:assert/strict'
import {
  approvePermit,
  checkPermit,
  summarizePermits,
} from '../lib/logic.js'

const NOW = '2026-06-15T12:00:00.000Z'

function basePermit() {
  return {
    id: 'PTW-1001',
    type: 'hot-work',
    applicant: 'Li Wei',
    area: 'Bay 3',
    start: '2026-06-15T08:00:00.000Z',
    end: '2026-06-16T08:00:00.000Z',
    hazards: ['ignition', 'hot surfaces'],
    controls: ['Fire watch posted', 'Fire extinguisher on site', 'Gas test completed'],
    approvals: [
      { role: 'area-authority', name: 'Wang', at: '2026-06-14T09:00:00.000Z' },
      { role: 'safety', name: 'Chen', at: '2026-06-14T10:00:00.000Z' },
    ],
    status: 'approved',
  }
}

test('a complete active hot-work permit is ready', () => {
  const result = checkPermit(basePermit(), NOW)
  assert.equal(result.ok, true)
  assert.equal(result.decision, 'ready')
  assert.equal(result.phase, 'active')
  assert.deepEqual(result.findings, [])
  assert.deepEqual(result.missingControls, [])
  assert.deepEqual(result.missingApprovals, [])
  assert.equal(result.summary.findings, 0)
})

test('missing required fields and invalid arrays are reported', () => {
  const permit = basePermit()
  delete permit.applicant
  delete permit.hazards
  const result = checkPermit(permit, NOW)
  assert.equal(result.ok, false)
  assert.equal(result.decision, 'blocked')
  assert.ok(result.findings.some((finding) => finding.code === 'missing-field' && finding.field === 'applicant'))
  assert.ok(result.findings.some((finding) => finding.code === 'invalid-field' && finding.field === 'hazards'))
})

test('hot work missing controls are listed by id', () => {
  const permit = basePermit()
  permit.controls = ['Fire watch posted']
  const result = checkPermit(permit, NOW)
  assert.equal(result.ok, false)
  assert.deepEqual(result.missingControls, ['extinguisher', 'gas-test'])
  assert.equal(result.findings.filter((finding) => finding.code === 'missing-control').length, 2)
})

test('confined-space aliases satisfy the control list', () => {
  const permit = basePermit()
  permit.type = 'confined space'
  permit.controls = [
    'Gas testing completed',
    'Forced ventilation running',
    'Standby attendant present',
    'Rescue plan and retrieval harness ready',
  ]
  const result = checkPermit(permit, NOW)
  assert.equal(result.ok, true)
  assert.deepEqual(result.missingControls, [])
  assert.equal(result.decision, 'ready')
})

test('missing and invalid approvals are reported', () => {
  const missing = basePermit()
  missing.approvals = missing.approvals.filter((approval) => approval.role !== 'safety')
  const missingResult = checkPermit(missing, NOW)
  assert.deepEqual(missingResult.missingApprovals, ['safety'])
  assert.ok(missingResult.findings.some((finding) => finding.code === 'missing-approval' && finding.role === 'safety'))

  const invalid = basePermit()
  invalid.approvals[1].at = 'not-a-date'
  const invalidResult = checkPermit(invalid, NOW)
  assert.deepEqual(invalidResult.missingApprovals, ['safety'])
  assert.ok(invalidResult.findings.some((finding) => finding.code === 'invalid-approval-date'))
})

test('expiry and not-yet-valid windows are distinguished', () => {
  const expired = checkPermit(basePermit(), '2026-06-17T00:00:00.000Z')
  assert.equal(expired.phase, 'expired')
  assert.equal(expired.decision, 'expired')
  assert.equal(expired.ok, false)
  assert.ok(expired.findings.some((finding) => finding.code === 'expired'))

  const future = checkPermit(basePermit(), '2026-06-15T07:00:00.000Z')
  assert.equal(future.phase, 'not-started')
  assert.equal(future.decision, 'pending')
  assert.equal(future.ok, true)
  assert.ok(future.findings.some((finding) => finding.code === 'not-yet-valid' && finding.severity === 'medium'))
})

test('invalid dates and reversed periods are rejected', () => {
  const reversed = basePermit()
  reversed.end = '2026-06-15T07:00:00.000Z'
  const result = checkPermit(reversed, NOW)
  assert.equal(result.phase, 'invalid')
  assert.equal(result.decision, 'invalid')
  assert.ok(result.findings.some((finding) => finding.code === 'invalid-period'))

  const badDate = checkPermit({ ...basePermit(), start: 'soon' }, NOW)
  assert.ok(badDate.findings.some((finding) => finding.code === 'invalid-date'))
})

test('approvePermit appends the approval, updates a pending permit, and rejects duplicates', () => {
  const permit = basePermit()
  permit.status = 'pending'
  permit.approvals = permit.approvals.filter((approval) => approval.role !== 'safety')
  const result = approvePermit(permit, { role: 'safety', name: 'Chen' }, NOW)
  assert.equal(result.ok, true)
  assert.equal(result.permit.status, 'approved')
  assert.equal(result.permit.approvals.length, 2)
  assert.equal(result.approval.at, NOW)
  assert.equal(result.check.decision, 'ready')
  assert.equal(permit.approvals.length, 1)
  assert.equal(permit.status, 'pending')

  const duplicate = approvePermit(result.permit, { role: 'safety officer', name: 'Zhao' }, NOW)
  assert.equal(duplicate.ok, false)
  assert.equal(duplicate.findings[0].code, 'duplicate-approval')
})

test('approvePermit rejects expired, blocked, and future-dated approvals', () => {
  const expired = approvePermit(basePermit(), { role: 'area-authority', name: 'Wang' }, '2026-06-17T00:00:00.000Z')
  assert.equal(expired.ok, false)
  assert.equal(expired.findings[0].code, 'permit-expired')

  const blocked = basePermit()
  blocked.controls = []
  blocked.status = 'pending'
  const blockedResult = approvePermit(blocked, { role: 'safety', name: 'Chen' }, NOW)
  assert.equal(blockedResult.ok, false)
  assert.equal(blockedResult.findings[0].code, 'permit-blocked')

  const future = approvePermit(basePermit(), { role: 'supervisor', name: 'Zhao', at: '2026-06-16T00:00:00.000Z' }, NOW)
  assert.equal(future.ok, false)
  assert.equal(future.findings[0].code, 'future-approval')
})

test('summarizePermits counts decisions, phases, and permits expiring soon', () => {
  const ready = basePermit()
  const expired = { ...basePermit(), id: 'PTW-1002', end: '2026-06-15T10:00:00.000Z' }
  const pending = { ...basePermit(), id: 'PTW-1003', start: '2026-06-15T20:00:00.000Z' }
  const cancelled = { ...basePermit(), id: 'PTW-1004', status: 'cancelled' }
  const blocked = { ...basePermit(), id: 'PTW-1005', controls: [] }

  const summary = summarizePermits([ready, expired, pending, cancelled, blocked], NOW)
  assert.equal(summary.total, 5)
  assert.equal(summary.ready, 1)
  assert.equal(summary.expired, 1)
  assert.equal(summary.pending, 1)
  assert.equal(summary.cancelled, 1)
  assert.equal(summary.blocked, 1)
  assert.equal(summary.expiringSoon, 1)
  assert.equal(summary.byType['hot-work'], 5)
  assert.equal(summary.byPhase.active, 3)
  assert.equal(summary.byPhase.expired, 1)
  assert.equal(summary.byPhase['not-started'], 1)
  assert.equal(summary.items.length, 5)
  assert.equal(summary.items.find((item) => item.id === 'PTW-1001').expiresInDays, 1)
  assert.ok(summary.findings.high > 0)

  const invalid = summarizePermits(null, NOW)
  assert.equal(invalid.total, 0)
  assert.equal(invalid.warnings[0].code, 'invalid-permits')
})
