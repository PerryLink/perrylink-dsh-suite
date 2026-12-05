import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildIndex,
  explain,
  normalizeIndex,
  parseDocsText,
  queryIndex,
  tokenize,
} from '../lib/logic.js'

const docs = [
  { id: 'd1', title: 'Deploy guide', text: 'Release the service safely with rollback steps', tags: ['Ops', 'deploy'] },
  { id: 'd2', title: 'Billing overview', text: 'Invoices, payments, and refund policy', tags: ['finance'] },
  { id: 'd3', title: '检索说明', text: '中文检索与关键词匹配的说明', tags: ['docs', 'zh'] },
  { id: 'd4', title: 'Security checklist', text: 'Deploy permissions and secret rotation', tags: ['ops', 'security'] },
  null,
  { id: 'd1', title: 'Duplicate', text: 'should be skipped', tags: [] },
]

test('tokenize lowercases, splits punctuation, and handles CJK and mixed text', () => {
  assert.deepEqual(tokenize('Deploy, rollback!'), ['deploy', 'rollback'])
  assert.deepEqual(tokenize('中文检索'), ['中', '文', '检', '索', '中文', '文检', '检索'])
  assert.deepEqual(tokenize('Hello世界'), ['hello', '世', '界', '世界'])
  assert.deepEqual(tokenize(''), [])
  assert.deepEqual(tokenize(null), [])
})

test('buildIndex normalizes tags and counts skipped and duplicate docs', () => {
  const index = buildIndex(docs)
  assert.equal(index.docCount, 4)
  assert.equal(index.skipped, 1)
  assert.equal(index.duplicates, 1)
  assert.deepEqual(index.docs[0].tags, ['ops', 'deploy'])
  assert.equal(index.docs[0].terms.deploy, 3)
  assert.equal(index.df.deploy, 2)
  assert.ok(index.avgLength > 0)
  assert.ok(index.totalTerms > 0)
})

test('queryIndex ranks the document matching more query terms first', () => {
  const index = buildIndex(docs)
  const result = queryIndex(index, { query: 'deploy rollback' })
  assert.equal(result.total, 2)
  assert.equal(result.results[0].id, 'd1')
  assert.ok(result.results[0].score > 0)
  assert.deepEqual(result.results[0].matchedTerms.map((match) => match.term).sort(), ['deploy', 'rollback'])
  assert.ok(result.results[0].matchedTerms.every((match) => match.tf > 0 && match.idf > 0))
})

test('tag filters support any and all modes', () => {
  const index = buildIndex(docs)
  const security = queryIndex(index, { query: 'deploy', filters: { tags: ['security'] } })
  assert.deepEqual(security.results.map((result) => result.id), ['d4'])

  const any = queryIndex(index, { query: 'deploy', filters: { tags: ['finance', 'security'] } })
  assert.deepEqual(any.results.map((result) => result.id), ['d4'])

  const all = queryIndex(index, { query: 'deploy', filters: { tags: ['ops', 'security'], tagMode: 'all' } })
  assert.deepEqual(all.results.map((result) => result.id), ['d4'])

  const allMiss = queryIndex(index, { query: 'deploy', filters: { tags: ['ops', 'finance'], tagMode: 'all' } })
  assert.equal(allMiss.total, 0)
})

test('limit slices results while total counts all matches', () => {
  const index = buildIndex(docs)
  const result = queryIndex(index, { query: 'deploy', limit: 1 })
  assert.equal(result.total, 2)
  assert.equal(result.results.length, 1)
  assert.equal(result.limit, 1)
})

test('empty and unmatched queries return no results', () => {
  const index = buildIndex(docs)
  assert.deepEqual(queryIndex(index, { query: '' }), { query: '', total: 0, limit: 10, results: [] })
  assert.equal(queryIndex(index, { query: 'nonexistentword' }).total, 0)
  assert.equal(queryIndex(index, { query: '   ' }).total, 0)
})

test('explain reports score, matched terms, and tags', () => {
  const result = queryIndex(buildIndex(docs), { query: 'rollback' })
  const text = explain(result.results[0])
  assert.match(text, /^d1: score /)
  assert.match(text, /rollback \(tf 1, idf /)
  assert.match(text, /tags: ops, deploy/)

  const empty = explain({ id: 'x', score: 0, matchedTerms: [], tags: [] })
  assert.equal(empty, 'x: score 0.0000; no query terms matched')
  assert.equal(explain(null), 'no result to explain')
})

test('an index survives a JSON round trip with the same ranking', () => {
  const index = buildIndex(docs)
  const roundTrip = normalizeIndex(JSON.parse(JSON.stringify(index)))
  const before = queryIndex(index, { query: 'deploy rollback' })
  const after = queryIndex(roundTrip, { query: 'deploy rollback' })
  assert.deepEqual(after.results.map((result) => result.id), before.results.map((result) => result.id))
  assert.deepEqual(after.results.map((result) => result.score), before.results.map((result) => result.score))
})

test('normalizeIndex rebuilds partial indexes and parseDocsText tolerates JSONL', () => {
  const rebuilt = normalizeIndex({ docs: [{ id: 'x', title: 'Deploy', text: 'rollback body' }] })
  assert.equal(rebuilt.docCount, 1)
  assert.equal(queryIndex(rebuilt, { query: 'rollback' }).results[0].id, 'x')

  assert.deepEqual(parseDocsText('[{"id":"a"}]'), [{ id: 'a' }])
  assert.deepEqual(parseDocsText('{"docs":[{"id":"b"}]}'), [{ id: 'b' }])
  assert.deepEqual(parseDocsText('{"id":"c"}\nnot json\n'), [{ id: 'c' }, null])
  assert.deepEqual(parseDocsText(''), [])
  assert.equal(buildIndex(null).docCount, 0)
})
