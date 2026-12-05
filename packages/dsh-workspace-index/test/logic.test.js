import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildIndex,
  queryIndex,
  summarizeIndex,
} from '../lib/logic.js'

const files = [
  { path: '/work/src/app.js', size: 120, tags: ['code', 'api'], text: 'export function handler() { return "ok" }' },
  { path: '/work/docs/guide.md', size: 240, tags: ['docs'], text: 'The handler is documented here.' },
  { path: '/work/src/util.js', tags: ['code'], text: 'export const helper = 1' },
]

test('buildIndex relativizes paths, sorts them, and keeps explicit sizes', () => {
  const index = buildIndex('/work', files, { builtAt: '2026-01-01T00:00:00.000Z' })
  assert.equal(index.builtAt, '2026-01-01T00:00:00.000Z')
  assert.deepEqual(index.files.map((file) => file.path), ['docs/guide.md', 'src/app.js', 'src/util.js'])
  assert.equal(index.files[1].size, 120)
  assert.deepEqual(index.files[1].tags, ['code', 'api'])
})

test('buildIndex defaults size from UTF-8 text and dedupes tags', () => {
  const index = buildIndex('', [
    { path: 'a.txt', text: 'héllo', tags: ['x', 'x', ' y '] },
  ], { builtAt: '2026-01-01T00:00:00.000Z' })
  assert.equal(index.files[0].size, Buffer.byteLength('héllo', 'utf8'))
  assert.deepEqual(index.files[0].tags, ['x', 'y'])
})

test('buildIndex drops malformed entries and lets duplicate paths win', () => {
  const index = buildIndex('/work', [
    null,
    { size: 1 },
    { path: 'src/a.js', text: 'old' },
    { path: 'src\\a.js', text: 'new' },
  ], { builtAt: '2026-01-01T00:00:00.000Z' })
  assert.equal(index.files.length, 1)
  assert.equal(index.files[0].path, 'src/a.js')
  assert.equal(index.files[0].text, 'new')
})

test('buildIndex handles a non-array file list', () => {
  const index = buildIndex('/work', null, { builtAt: '2026-01-01T00:00:00.000Z' })
  assert.deepEqual(index.files, [])
  assert.equal(typeof index.builtAt, 'string')
})

test('queryIndex matches text in the path and body with scoring', () => {
  const index = buildIndex('/work', files, { builtAt: '2026-01-01T00:00:00.000Z' })
  const result = queryIndex(index, { text: 'HANDLER' })
  assert.equal(result.total, 2)
  const app = result.items.find((item) => item.path === 'src/app.js')
  assert.equal(app.score, 1)
  const docs = result.items.find((item) => item.path === 'docs/guide.md')
  assert.match(docs.excerpt, /handler is documented/)
})

test('queryIndex gives path hits more weight than body hits', () => {
  const index = buildIndex('/work', [
    { path: 'src/handler.js', text: 'nothing here' },
    { path: 'src/other.js', text: 'handler handler' },
  ], { builtAt: '2026-01-01T00:00:00.000Z' })
  const result = queryIndex(index, { text: 'handler' })
  assert.equal(result.items[0].path, 'src/handler.js')
  assert.equal(result.items[1].path, 'src/other.js')
})

test('queryIndex filters by tag and extension together', () => {
  const index = buildIndex('/work', files, { builtAt: '2026-01-01T00:00:00.000Z' })
  assert.deepEqual(queryIndex(index, { tag: 'CODE' }).items.map((item) => item.path), ['src/app.js', 'src/util.js'])
  assert.deepEqual(queryIndex(index, { ext: '.md' }).items.map((item) => item.path), ['docs/guide.md'])
  assert.deepEqual(queryIndex(index, { tag: 'code', ext: 'js', text: 'helper' }).items.map((item) => item.path), ['src/util.js'])
})

test('queryIndex applies limit and reports the total before limiting', () => {
  const index = buildIndex('/work', files, { builtAt: '2026-01-01T00:00:00.000Z' })
  const result = queryIndex(index, { limit: 1 })
  assert.equal(result.total, 3)
  assert.equal(result.returned, 1)
  assert.equal(result.items.length, 1)
  assert.equal(queryIndex(index, { text: 'no-such-token' }).total, 0)
})

test('queryIndex handles an empty or malformed index', () => {
  assert.deepEqual(queryIndex(null, { text: 'x' }), { total: 0, returned: 0, items: [] })
  assert.deepEqual(queryIndex({ files: 'nope' }, {}), { total: 0, returned: 0, items: [] })
})

test('summarizeIndex reports counts, sizes, extensions, and tags', () => {
  const index = buildIndex('/work', files, { builtAt: '2026-01-01T00:00:00.000Z' })
  const markdown = summarizeIndex(index)
  assert.match(markdown, /- \*\*Files:\*\* 3/)
  assert.match(markdown, /- \*\*Total size:\*\* 383 bytes/)
  assert.match(markdown, /## Extensions\n\n- js: 2\n- md: 1/)
  assert.match(markdown, /## Tags\n\n- code: 2\n- api: 1\n- docs: 1/)
})

test('summarizeIndex handles an empty index', () => {
  const markdown = summarizeIndex({ files: [], builtAt: '2026-01-01T00:00:00.000Z' })
  assert.match(markdown, /_No files indexed\._/)
  assert.equal(summarizeIndex(null).includes('(unknown)'), true)
})
