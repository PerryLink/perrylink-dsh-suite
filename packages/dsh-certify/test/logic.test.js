import test from 'node:test'
import assert from 'node:assert/strict'
import { CHECKS, certify, gradeFor } from '../lib/logic.js'

const pkg = {
  name: 'dsh-example',
  version: '1.2.3',
  description: 'Example plugin for tests.',
  license: 'Apache-2.0',
  engines: { node: '^22.19.0 || >=24.0.0', dsh: '>=0.2.3-0 <0.3.0' },
  dsh: { manifestVersion: 1, bundle: { patch: './cordis.patch.yml' } },
  files: ['index.js', 'cordis.patch.yml'],
}

const complete = {
  packageJson: pkg,
  hasReadme: true,
  hasLicense: true,
  hasTests: true,
  hasIcon: true,
  hasLocale: true,
  hasPatch: true,
}

test('a complete plugin scores 100 and grade A with no findings', () => {
  const result = certify(complete)
  assert.equal(result.score, 100)
  assert.equal(result.grade, 'A')
  assert.equal(result.checks.length, 7)
  assert.equal(result.checks.every((check) => check.pass), true)
  assert.equal(result.findings.length, 0)
})

test('missing README and LICENSE deduct their weights and add findings', () => {
  const result = certify({ ...complete, hasReadme: false, hasLicense: false })
  assert.equal(result.score, 75)
  assert.equal(result.grade, 'C')
  assert.equal(result.checks.find((check) => check.id === 'readme').pass, false)
  const errors = result.findings.filter((finding) => finding.severity === 'error')
  assert.equal(errors.length, 2)
  assert.deepEqual(errors.map((finding) => finding.id).sort(), ['license', 'readme'])
})

test('invalid package.json metadata fails the package check', () => {
  const result = certify({
    ...complete,
    packageJson: { name: 'Bad Name', version: '1.0', dsh: {} },
  })
  assert.equal(result.score, 75)
  const packageResult = result.checks.find((check) => check.id === 'package-json')
  assert.equal(packageResult.pass, false)
  assert.match(packageResult.detail, /name/)
  assert.match(packageResult.detail, /version/)
  assert.match(packageResult.detail, /manifestVersion/)
  assert.equal(result.findings.filter((finding) => finding.id === 'package-json').length, 3)
})

test('gradeFor maps score boundaries', () => {
  assert.equal(gradeFor(100), 'A')
  assert.equal(gradeFor(90), 'A')
  assert.equal(gradeFor(89), 'B')
  assert.equal(gradeFor(80), 'B')
  assert.equal(gradeFor(79), 'C')
  assert.equal(gradeFor(70), 'C')
  assert.equal(gradeFor(69), 'D')
  assert.equal(gradeFor(60), 'D')
  assert.equal(gradeFor(59), 'F')
  assert.equal(gradeFor(Number.NaN), 'F')
})

test('malformed input fails all checks instead of throwing', () => {
  const result = certify(null)
  assert.equal(result.score, 0)
  assert.equal(result.grade, 'F')
  assert.equal(result.checks.length, 7)
  assert.equal(result.checks.every((check) => check.pass === false), true)
  assert.equal(result.findings.length, 7)
})

test('package.json may be supplied as a JSON string', () => {
  const valid = certify({ ...complete, packageJson: JSON.stringify(pkg) })
  assert.equal(valid.score, 100)
  assert.equal(valid.findings.length, 0)

  const invalid = certify({ ...complete, packageJson: '{not json' })
  assert.equal(invalid.score, 75)
  assert.match(invalid.checks[0].detail, /not valid JSON/)
})

test('quality warnings do not deduct points', () => {
  const result = certify({
    ...complete,
    packageJson: {
      name: 'dsh-example',
      version: '1.0.0',
      dsh: { manifestVersion: 1 },
    },
  })
  assert.equal(result.score, 100)
  assert.equal(result.grade, 'A')
  assert.equal(result.findings.length, 5)
  assert.equal(result.findings.every((finding) => finding.severity === 'warn'), true)
})

test('check weights add up to 100', () => {
  assert.equal(CHECKS.reduce((total, check) => total + check.weight, 0), 100)
})
