import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeState,
  openIncident,
  reportIncident,
  sortIncidents,
  summarizeIncidents,
  updateIncident,
} from '../lib/logic.js'

const now = '2026-01-03T00:00:00.000Z'

const baseState = {
  incidents: [
    {
      id: 'INC-1',
      title: 'API outage',
      severity: 'critical',
      status: 'resolved',
      startedAt: '2026-01-01T00:00:00Z',
      detectedAt: '2026-01-01T00:05:00Z',
      resolvedAt: '2026-01-01T01:00:00Z',
      timeline: [{ ts: '2026-01-01T00:01:00Z', text: 'paged on-call' }],
      rootCause: 'bad deploy',
      actions: ['rolled back'],
    },
    {
      id: 'INC-2',
      title: 'Slow search',
      severity: 'medium',
      status: 'open',
      startedAt: '2026-01-02T00:00:00Z',
    },
    {
      id: 'INC-3',
      title: 'Cache stampede',
      severity: 'high',
      status: 'resolved',
      startedAt: '2026-01-01T02:00:00Z',
      detectedAt: '2026-01-01T02:10:00Z',
      resolvedAt: '2026-01-01T05:00:00Z',
    },
  ],
}

test('normalizeState drops junk and canonicalizes fields', () => {
  assert.deepEqual(normalizeState(null), { incidents: [] })
  assert.deepEqual(normalizeState({ incidents: 'nope' }), { incidents: [] })
  const state = normalizeState([
    null,
    'broken',
    {
      title: 'Disk full',
      severity: 'sev1',
      status: 'closed',
      timeline: ['noticed alert', { ts: '2026-01-01T00:00:00Z', text: 'freed space' }, {}],
      actions: ['deleted logs', { text: 'resized volume' }, 7],
    },
  ])
  assert.equal(state.incidents.length, 1)
  const [incident] = state.incidents
  assert.equal(incident.id, 'INC-3')
  assert.equal(incident.title, 'Disk full')
  assert.equal(incident.severity, 'critical')
  assert.equal(incident.status, 'resolved')
  assert.deepEqual(incident.actions, ['deleted logs', 'resized volume'])
  assert.equal(incident.timeline.length, 2)
  assert.equal(incident.timeline[1].text, 'freed space')
})

test('openIncident fills defaults without mutating the input state', () => {
  const input = { incidents: [] }
  const result = openIncident(input, { title: 'DB down' }, { now })
  assert.equal(result.ok, true)
  assert.deepEqual(result.incident, {
    id: 'INC-1',
    title: 'DB down',
    severity: 'medium',
    status: 'open',
    startedAt: now,
    detectedAt: now,
    resolvedAt: '',
    timeline: [{ ts: now, text: 'Incident opened' }],
    rootCause: '',
    actions: [],
  })
  assert.deepEqual(input, { incidents: [] })
  assert.equal(result.state.incidents.length, 1)
})

test('openIncident honors aliases and generates the next id', () => {
  const result = openIncident(baseState, {
    title: 'Writes failing',
    severity: 'sev1',
    status: 'resolved',
    startedAt: '2026-01-03T01:00:00Z',
  }, { now })
  assert.equal(result.ok, true)
  assert.equal(result.incident.id, 'INC-4')
  assert.equal(result.incident.severity, 'critical')
  assert.equal(result.incident.resolvedAt, now)
  const duplicate = openIncident(baseState, { id: 'INC-1', title: 'again' }, { now })
  assert.equal(duplicate.ok, false)
  assert.match(duplicate.error, /already exists/)
})

test('openIncident rejects unknown severity and status', () => {
  const badSeverity = openIncident({}, { title: 'x', severity: 'cosmic' }, { now })
  assert.equal(badSeverity.ok, false)
  assert.match(badSeverity.error, /unknown severity/)
  const badStatus = openIncident({}, { title: 'x', status: 'waiting' }, { now })
  assert.equal(badStatus.ok, false)
  assert.match(badStatus.error, /unknown status/)
})

test('updateIncident appends notes, actions, and the resolution time', () => {
  const investigating = updateIncident(baseState, {
    id: 'INC-2',
    status: 'investigating',
    note: 'looking at query plans',
    actions: ['added index'],
  }, { now })
  assert.equal(investigating.ok, true)
  assert.deepEqual(investigating.changed, ['status', 'timeline', 'actions'])
  assert.equal(investigating.incident.status, 'investigating')
  assert.equal(investigating.incident.timeline.at(-1).text, 'looking at query plans')
  assert.deepEqual(investigating.incident.actions, ['added index'])

  const resolved = updateIncident(investigating.state, { id: 'INC-2', status: 'resolved' }, { now })
  assert.equal(resolved.ok, true)
  assert.equal(resolved.incident.resolvedAt, now)
  assert.equal(resolved.incident.status, 'resolved')
})

test('updateIncident clears resolvedAt when an incident is reopened', () => {
  const result = updateIncident(baseState, { id: 'INC-1', status: 'investigating' }, { now })
  assert.equal(result.ok, true)
  assert.equal(result.incident.resolvedAt, '')
  assert.deepEqual(result.changed, ['status', 'resolvedAt'])
})

test('updateIncident rejects missing, unknown, and invalid updates', () => {
  assert.equal(updateIncident(baseState, { status: 'resolved' }, { now }).ok, false)
  assert.match(updateIncident(baseState, { id: 'INC-99' }, { now }).error, /not found/)
  assert.equal(updateIncident(baseState, { id: 'INC-2', status: 'waiting' }, { now }).ok, false)
  assert.equal(updateIncident(baseState, { id: 'INC-2', severity: 'cosmic' }, { now }).ok, false)
})

test('summarizeIncidents counts severities and averages MTTR', () => {
  const summary = summarizeIncidents(baseState)
  assert.equal(summary.total, 3)
  assert.equal(summary.open, 1)
  assert.equal(summary.resolved, 2)
  assert.deepEqual(summary.bySeverity, { critical: 1, high: 1, medium: 1, low: 0 })
  assert.deepEqual(summary.byStatus, { open: 1, investigating: 0, mitigated: 0, resolved: 2 })
  assert.equal(summary.measured, 2)
  assert.equal(summary.mttrMs, 7200000)
  assert.equal(summary.mttrHours, 2)
  const critical = summary.mttrBySeverity.find((row) => row.severity === 'critical')
  assert.equal(critical.measured, 1)
  assert.equal(critical.mttrHours, 1)
})

test('summarizeIncidents ignores unparseable timestamps and empty states', () => {
  const summary = summarizeIncidents({
    incidents: [
      { id: 'INC-1', status: 'resolved', startedAt: 'yesterday', resolvedAt: 'today', severity: 'low' },
      { id: 'INC-2', status: 'resolved', startedAt: '2026-01-01T00:00:00Z', resolvedAt: '2026-01-01T00:00:30Z', severity: 'low' },
    ],
  })
  assert.equal(summary.resolved, 2)
  assert.equal(summary.measured, 1)
  assert.equal(summary.mttrMs, 30000)
  assert.equal(summary.mttrHours, 0.01)

  const empty = summarizeIncidents(null)
  assert.equal(empty.total, 0)
  assert.equal(empty.mttrMs, 0)
  assert.equal(empty.mttrHours, 0)
  assert.equal(empty.mttrBySeverity.length, 4)
  assert.ok(empty.mttrBySeverity.every((row) => row.measured === 0))
})

test('reportIncident renders one incident as Markdown', () => {
  const markdown = reportIncident(baseState, { id: 'INC-1', now })
  assert.match(markdown, /^# INC-1: API outage/m)
  assert.match(markdown, /\| Severity \| critical \|/)
  assert.match(markdown, /\| Time to resolve \| 1 h \|/)
  assert.match(markdown, /paged on-call/)
  assert.match(markdown, /bad deploy/)
  assert.match(markdown, /- rolled back/)
  assert.match(markdown, /Generated: 2026-01-03T00:00:00.000Z/)
})

test('reportIncident renders the whole state and handles a missing id', () => {
  const markdown = reportIncident(baseState, { now })
  assert.match(markdown, /^# Incident report/m)
  assert.match(markdown, /- Total: 3/)
  assert.match(markdown, /- Open: 1/)
  assert.match(markdown, /- MTTR: 2 h across 2 resolved incident\(s\)/)
  assert.match(markdown, /\| critical \| 1 \| 1 \| 1 h \|/)
  assert.match(markdown, /### INC-2: Slow search/)
  assert.match(reportIncident(baseState, { id: 'INC-99' }), /Incident not found: INC-99/)
})

test('sortIncidents puts open and severe incidents first', () => {
  const sorted = sortIncidents(baseState)
  assert.deepEqual(sorted.map((incident) => incident.id), ['INC-2', 'INC-1', 'INC-3'])
})
