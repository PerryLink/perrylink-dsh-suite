import test from 'node:test'
import assert from 'node:assert/strict'
import {
  compareVersions,
  matchesAffected,
  normalizeAdvisories,
  normalizeDependencies,
  scanDependencies,
  summarize,
} from '../lib/logic.js'

const DB = {
  advisories: [
    { id: 'ADV-1', package: 'lodash', affected: '<=4.17.20', severity: 'high', title: 'Prototype pollution', url: 'https://example.test/adv-1' },
    { id: 'ADV-2', package: 'minimist', affected: '<1.2.6', severity: 'critical', title: 'Prototype pollution', url: 'https://example.test/adv-2' },
    { id: 'ADV-3', package: 'express', affected: '4.18.2', severity: 'medium', title: 'Open redirect', url: 'https://example.test/adv-3' },
    { id: 'ADV-4', package: 'left-pad', affected: '*', severity: 'low', title: 'Deprecated package', url: '' },
    { id: 'ADV-5', package: '@scope/pkg', affected: '>=2.0.0', severity: 'high', title: 'Remote code execution', url: '' },
  ],
}

test('exact affected version matches only that version', () => {
  const exact = scanDependencies([{ name: 'express', version: '4.18.2' }], DB)
  assert.equal(exact.vulnerable, 1)
  assert.equal(exact.findings[0].id, 'ADV-3')

  const newer = scanDependencies([{ name: 'express', version: '4.18.3' }], DB)
  assert.equal(newer.vulnerable, 0)
})

test('upper-bound spec matches older versions', () => {
  const result = scanDependencies([
    { name: 'lodash', version: '4.17.21' },
    { name: 'lodash', version: '4.17.20' },
  ], DB)
  assert.equal(result.vulnerable, 1)
  assert.equal(result.findings[0].version, '4.17.20')
  assert.equal(result.findings[0].severity, 'high')
})

test('lower-bound and strict range comparisons work', () => {
  assert.equal(matchesAffected('1.2.5', '<1.2.6'), true)
  assert.equal(matchesAffected('1.2.6', '<1.2.6'), false)
  assert.equal(matchesAffected('1.10.0', '>=1.9.9'), true)
  assert.equal(compareVersions('1.10.0', '1.9.9'), 1)
  assert.equal(compareVersions('v2.0.0', '2.0.0'), 0)
})

test('wildcard spec and scoped package names match', () => {
  const result = scanDependencies([
    { name: 'left-pad', version: '0.0.1' },
    { name: '@scope/pkg', version: '2.1.0' },
  ], DB)
  assert.equal(result.vulnerable, 2)
  assert.deepEqual(result.findings.map((finding) => finding.id).sort(), ['ADV-4', 'ADV-5'])
})

test('a missing version matches wildcard but not an exact range', () => {
  assert.equal(matchesAffected('', '*'), true)
  assert.equal(matchesAffected('', '4.18.2'), false)
  assert.equal(matchesAffected('', '<=4.18.2'), false)
})

test('dependency normalization accepts arrays, strings, and package.json maps', () => {
  const fromStrings = normalizeDependencies(['lodash@4.17.20', '@scope/pkg@2.1.0', 'plain'])
  assert.deepEqual(fromStrings[0], { name: 'lodash', version: '4.17.20' })
  assert.deepEqual(fromStrings[1], { name: '@scope/pkg', version: '2.1.0' })
  assert.deepEqual(fromStrings[2], { name: 'plain', version: '' })

  const fromManifest = normalizeDependencies({
    dependencies: { lodash: '4.17.20', '@scope/pkg': '2.1.0' },
    devDependencies: { minimist: '1.2.5' },
  })
  assert.deepEqual(
    fromManifest.map((dependency) => dependency.name).sort(),
    ['@scope/pkg', 'lodash', 'minimist'],
  )
})

test('malformed dependency and advisory entries are skipped defensively', () => {
  const result = scanDependencies(
    [null, {}, { name: 'lodash' }, { name: 'lodash', version: '4.17.20' }],
    {
      advisories: [
        null,
        { package: '' },
        { id: 'X', package: 'lodash', affected: '<=4.17.20', severity: 'weird' },
        'nope',
      ],
    },
  )
  assert.equal(result.vulnerable, 1)
  assert.equal(result.advisories, 1)
  assert.equal(result.findings[0].severity, 'unknown')
})

test('summary counts severities and ranks packages', () => {
  const summary = summarize([
    { package: 'a', severity: 'high' },
    { package: 'a', severity: 'critical' },
    { package: 'b', severity: 'low' },
    { package: 'c', severity: 'high' },
  ])
  assert.equal(summary.total, 4)
  assert.equal(summary.bySeverity.critical, 1)
  assert.equal(summary.bySeverity.high, 2)
  assert.equal(summary.bySeverity.low, 1)
  assert.equal(summary.highest, 'critical')
  assert.deepEqual(summary.topPackages[0], { package: 'a', count: 2 })
})

test('an empty dependency list yields a none-risk summary', () => {
  const result = scanDependencies([], { advisories: [] })
  assert.equal(result.dependencies, 0)
  assert.equal(result.vulnerable, 0)
  const summary = summarize(result.findings)
  assert.equal(summary.total, 0)
  assert.equal(summary.highest, 'none')
  assert.deepEqual(summary.topPackages, [])
})

test('advisory severity is normalized case-insensitively', () => {
  const advisories = normalizeAdvisories({
    advisories: [{ package: 'x', affected: '*', severity: 'HIGH' }],
  })
  assert.equal(advisories[0].severity, 'high')
  assert.equal(advisories[0].id, 'ADV-1')
})
