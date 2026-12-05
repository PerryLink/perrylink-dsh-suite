import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildManifest,
  checkManifest,
  normalizeManifest,
  toMarkdown,
} from '../lib/logic.js'

const hash = (value) => `h:${String(value)}`

test('buildManifest hashes content, normalizes paths, and sorts', () => {
  const manifest = buildManifest([
    { path: './src/b.js', content: 'bb' },
    { path: 'src\\a.js', content: 'aaa' },
  ], { hash, commands: ['npm test'], env: { node: 'v24' } })
  assert.deepEqual(manifest.files, [
    { path: 'src/a.js', sha256: 'h:aaa' },
    { path: 'src/b.js', sha256: 'h:bb' },
  ])
  assert.deepEqual(manifest.commands, ['npm test'])
  assert.equal(manifest.env.node, 'v24')
})

test('buildManifest keeps an explicit sha256 and de-duplicates paths', () => {
  const manifest = buildManifest([
    { path: 'data.csv', content: 'ignored' },
    { path: './data.csv', sha256: 'ABCDEF' },
  ], { hash })
  assert.deepEqual(manifest.files, [{ path: 'data.csv', sha256: 'abcdef' }])
})

test('buildManifest tolerates malformed input without throwing', () => {
  const empty = buildManifest(null)
  assert.deepEqual(empty, { files: [], env: {}, commands: [] })
  const mixed = buildManifest([null, 7, { path: '' }, { path: 'ok.txt' }, { content: 'x' }], { hash })
  assert.deepEqual(mixed.files, [{ path: 'ok.txt' }])
})

test('normalizeManifest ignores content and drops invalid entries', () => {
  const manifest = normalizeManifest({
    files: [{ path: 'a', content: 'x' }, null, { path: 'b', sha256: ' ' }],
    env: null,
    commands: [' ok ', 3, ''],
  })
  assert.deepEqual(manifest.files, [{ path: 'a' }, { path: 'b' }])
  assert.deepEqual(manifest.commands, ['ok'])
})

test('checkManifest reports changed hashes with both values', () => {
  const manifest = buildManifest([{ path: 'a.csv', content: 'aaa' }], { hash })
  const result = checkManifest(manifest, [{ path: 'a.csv', content: 'zzz' }], { hash })
  assert.equal(result.ok, false)
  assert.deepEqual(result.changed, [{ path: 'a.csv', expected: 'h:aaa', actual: 'h:zzz' }])
  assert.deepEqual(result.missing, [])
  assert.deepEqual(result.extra, [])
})

test('checkManifest reports missing and extra paths', () => {
  const manifest = buildManifest([{ path: 'a.txt', content: 'a' }, { path: 'b.txt', content: 'b' }], { hash })
  const result = checkManifest(manifest, [
    { path: 'a.txt', content: 'a' },
    { path: 'c.txt', content: 'c' },
  ], { hash })
  assert.equal(result.ok, false)
  assert.deepEqual(result.missing, ['b.txt'])
  assert.deepEqual(result.extra, ['c.txt'])
})

test('checkManifest is ok when hashes match and skips hashless entries', () => {
  const manifest = buildManifest([{ path: 'a', content: 'a' }, { path: 'b' }], { hash })
  const result = checkManifest(manifest, [{ path: 'a', content: 'a' }, { path: 'b', content: 'changed' }], { hash })
  assert.equal(result.ok, true)
  assert.equal(result.expected, 2)
  assert.equal(result.actual, 2)
})

test('checkManifest accepts the { files, hash } overload and malformed input', () => {
  const manifest = buildManifest([{ path: 'a', content: 'a' }], { hash })
  const ok = checkManifest(manifest, { files: [{ path: 'a', content: 'a' }], hash })
  assert.equal(ok.ok, true)
  const empty = checkManifest(null, null)
  assert.equal(empty.ok, true)
  assert.deepEqual(empty.missing, [])
  assert.deepEqual(empty.changed, [])
  assert.deepEqual(empty.extra, [])
})

test('toMarkdown renders env, commands, files, and empty states', () => {
  const manifest = buildManifest([{ path: 'a|b.csv', content: 'x' }], {
    hash,
    env: { node: 'v24', os: 'linux' },
    commands: ['npm test'],
  })
  const markdown = toMarkdown(manifest)
  assert.match(markdown, /^# Reproducibility manifest/)
  assert.match(markdown, /\| node \| v24 \|/)
  assert.match(markdown, /1\. `npm test`/)
  assert.match(markdown, /a\\\|b\.csv/)
  assert.match(markdown, /h:x/)
  assert.match(toMarkdown({}), /_No files recorded\._/)
  assert.match(toMarkdown({}), /_No commands recorded\._/)
})
