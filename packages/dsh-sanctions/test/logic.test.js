import test from 'node:test'
import assert from 'node:assert/strict'
import {
  nameSimilarity,
  normalizeList,
  normalizeName,
  parseNamesText,
  screenNames,
  summarizeEntries,
} from '../lib/logic.js'

const entries = [
  {
    id: 'SDN-1',
    name: 'John Smith',
    aliases: ['Smith, John', 'J. Smith'],
    country: 'US',
    list: 'test-list',
  },
  {
    id: 'SDN-2',
    name: 'Acme Corporation',
    aliases: ['Acme Corp'],
    country: 'GB',
    list: 'test-list',
  },
]

test('normalizeName folds case, punctuation, spacing, and diacritics', () => {
  assert.equal(normalizeName('  JOHN   SMITH '), 'john smith')
  assert.equal(normalizeName('Smith, John'), 'smith john')
  assert.equal(normalizeName('José  Núñez'), 'jose nunez')
  assert.equal(normalizeName('O’Brien'), 'obrien')
  assert.equal(normalizeName('王 小明'), '王小明')
  assert.equal(normalizeName(''), '')
})

test('exact and reordered names score highly', () => {
  assert.deepEqual(nameSimilarity('John Smith', 'john smith'), { score: 100, matchType: 'exact' })
  const reordered = nameSimilarity('Smith John', 'John Smith')
  assert.equal(reordered.score, 95)
  assert.equal(reordered.matchType, 'reordered')
  assert.equal(nameSimilarity('', 'John').score, 0)
})

test('corporate suffixes are normalized before comparison', () => {
  const result = nameSimilarity('Acme Corp', 'Acme Corporation')
  assert.equal(result.score, 95)
  assert.equal(result.matchType, 'normalized')
})

test('subset names get partial scores and single tokens stay low confidence', () => {
  assert.equal(nameSimilarity('Wang Xiaoming', 'Wang Xiaoming Jr').score, 88)
  assert.equal(nameSimilarity('Wang', 'Wang Xiaoming').score, 62)
  assert.equal(nameSimilarity('Alice Wong', 'Bob Lee').score, 0)
})

test('screening matches an alias and reports score plus matchedAlias', () => {
  const result = screenNames(['John Smith'], entries)
  assert.equal(result.hits.length, 1)
  const hit = result.hits[0]
  assert.equal(hit.entryId, 'SDN-1')
  assert.equal(hit.score, 100)
  assert.equal(hit.matchedAlias, null)
  assert.equal(hit.matchType, 'exact')

  const viaAlias = screenNames(['Smith, John'], [
    { id: 'A', name: 'John Smith', aliases: ['Smith, John'], country: 'US', list: 'x' },
  ])
  assert.equal(viaAlias.hits[0].matchedAlias, 'Smith, John')
})

test('threshold controls low-confidence hits and summary counts bands', () => {
  const low = screenNames(
    ['Wang'],
    [{ id: 'W', name: 'Wang Xiaoming', aliases: [], country: 'CN', list: 'x' }],
    { threshold: 70 },
  )
  assert.equal(low.hits.length, 0)

  const included = screenNames(
    ['Wang'],
    [{ id: 'W', name: 'Wang Xiaoming', aliases: [], country: 'CN', list: 'x' }],
    { threshold: 60 },
  )
  assert.equal(included.hits.length, 1)
  assert.equal(included.hits[0].score, 62)
  assert.equal(included.hits[0].band, 'low')
  assert.equal(included.summary.low, 1)
})

test('unmatched names and deduplicated queries are reported', () => {
  const result = screenNames(['John Smith', 'John Smith', 'Nobody Here'], entries)
  assert.deepEqual(result.unmatched, ['Nobody Here'])
  assert.equal(result.summary.names, 2)
  assert.equal(result.summary.matchedNames, 1)
  assert.equal(result.summary.exact, 1)
  assert.equal(result.summary.hits, 1)
})

test('malformed lists are counted instead of throwing', () => {
  const list = normalizeList({
    entries: [
      null,
      { id: 'bad' },
      { name: '  ' },
      { name: 'Good Name', aliases: 'One; Two', country: 'US', list: 'L' },
    ],
  })
  assert.equal(list.malformed, 3)
  assert.equal(list.entries.length, 1)
  assert.deepEqual(list.entries[0].aliases, ['One', 'Two'])
  assert.equal(screenNames(null, null).hits.length, 0)
  assert.equal(normalizeList(undefined).entries.length, 0)
})

test('parseNamesText accepts JSON arrays, names objects, and line lists', () => {
  assert.deepEqual(parseNamesText('["A", "B"]'), ['A', 'B'])
  assert.deepEqual(parseNamesText('{"names":["A"]}'), ['A'])
  assert.deepEqual(parseNamesText('1. Alice\n- Bob\n\n'), ['Alice', 'Bob'])
  assert.deepEqual(parseNamesText(''), [])
})

test('summarizeEntries counts aliases, lists, and countries', () => {
  const summary = summarizeEntries(normalizeList({ entries }).entries)
  assert.equal(summary.total, 2)
  assert.equal(summary.aliases, 3)
  assert.deepEqual(summary.lists, [{ list: 'test-list', count: 2 }])
  assert.deepEqual(summary.countries, [{ country: 'GB', count: 1 }, { country: 'US', count: 1 }])
})

test('Chinese names with spaces compact before matching', () => {
  const result = screenNames(['王 小明'], [{ id: 'C', name: '王小明', aliases: [], country: 'CN', list: 'x' }])
  assert.equal(result.hits.length, 1)
  assert.equal(result.hits[0].score, 100)
})
