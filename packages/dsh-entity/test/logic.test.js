import test from 'node:test'
import assert from 'node:assert/strict'
import {
  mergeEntities,
  normalizeRecord,
  normalizeText,
  resolveEntities,
  scorePair,
  tokenJaccard,
} from '../lib/logic.js'

test('normalization strips accents, case, punctuation, and extra whitespace', () => {
  assert.equal(normalizeText('  José   Álvarez '), 'jose alvarez')
  const record = normalizeRecord({
    id: 7,
    name: '  José   Álvarez ',
    email: 'Jose@Example.COM',
    phone: '+86 138-0000-0000',
    org: 'Acme  Labs',
  })
  assert.equal(record.id, '7')
  assert.equal(record.name, 'José Álvarez')
  assert.equal(record.email, 'jose@example.com')
  assert.equal(record.phoneNorm, '8613800000000')
  assert.equal(record.nameNorm, 'jose alvarez')
  assert.equal(record.tokens.includes('jose'), true)
  assert.equal(record.tokens.includes('phone:8613800000000'), true)
})

test('token Jaccard handles overlap, identical, and empty sets', () => {
  assert.equal(tokenJaccard(['alice', 'smith'], ['alice', 'smith']), 1)
  assert.equal(tokenJaccard(['alice', 'smith'], ['alice', 'smith', 'jr']), 2 / 3)
  assert.equal(tokenJaccard(['alice'], ['bob']), 0)
  assert.equal(tokenJaccard([], ['bob']), 0)
})

test('pair scoring prefers exact email, phone, and name signals', () => {
  const base = normalizeRecord({ id: 'a', name: 'Alice Smith', email: 'alice@example.com', phone: '13800000000', org: 'Acme Labs' })
  const sameEmail = normalizeRecord({ id: 'b', name: 'Alice S.', email: 'ALICE@example.com', org: 'Beta' })
  const sameName = normalizeRecord({ id: 'c', name: 'Alice Smith', email: 'other@example.com', org: 'Beta' })
  const sameOrgOnly = normalizeRecord({ id: 'd', name: 'Bob Jones', org: 'Acme Labs' })

  const emailScore = scorePair(base, sameEmail)
  assert.equal(emailScore.score, 0.95)
  assert.equal(emailScore.reasons.includes('email'), true)

  const nameScore = scorePair(base, sameName)
  assert.equal(nameScore.score, 0.8)
  assert.equal(nameScore.reasons.includes('name'), true)

  const orgScore = scorePair(base, sameOrgOnly)
  assert.equal(orgScore.score < 0.7, true)
  assert.equal(orgScore.reasons.includes('org-tokens'), true)
})

test('exact email clusters two records', () => {
  const result = resolveEntities([
    { id: 'r1', name: 'Alice Smith', email: 'alice@example.com' },
    { id: 'r2', name: 'Alicia Smith', email: 'ALICE@example.com' },
  ])
  assert.equal(result.clusters.length, 1)
  assert.deepEqual(result.clusters[0].members, ['r1', 'r2'])
  assert.equal(result.clusters[0].canonicalId, 'r1')
  assert.equal(result.clusters[0].confidence, 0.95)
  assert.equal(result.clusters[0].reasons.includes('email'), true)
  assert.equal(result.links.length, 1)
  assert.deepEqual(result.summary, {
    records: 2,
    usable: 2,
    skipped: 0,
    duplicates: 0,
    clusters: 1,
    matchedLinks: 1,
    singletons: 0,
    comparedPairs: 1,
    threshold: 0.7,
  })
})

test('threshold can keep exact-name records apart', () => {
  const records = [
    { id: 'a', name: 'Alice Smith' },
    { id: 'b', name: 'Alice Smith', email: 'different@example.com' },
  ]
  const loose = resolveEntities(records, { threshold: 0.7 })
  assert.equal(loose.clusters.length, 1)
  const strict = resolveEntities(records, { threshold: 0.85 })
  assert.equal(strict.clusters.length, 2)
  assert.equal(strict.links.length, 0)
  assert.equal(strict.summary.singletons, 2)
})

test('matching is transitive through a chain of links', () => {
  const result = resolveEntities([
    { id: 'r1', name: 'Alice Smith', email: 'alice@example.com' },
    { id: 'r2', name: 'Alicia Smith', email: 'alice@example.com', phone: '5550000' },
    { id: 'r3', name: 'Alice S.', email: 'other@example.com', phone: '5550000' },
  ])
  assert.equal(result.clusters.length, 1)
  assert.equal(result.clusters[0].size, 3)
  assert.deepEqual(result.clusters[0].members, ['r1', 'r2', 'r3'])
  assert.equal(result.links.length, 2)
  assert.equal(result.clusters[0].canonicalId, 'r2')
})

test('malformed and duplicate records are skipped, not thrown', () => {
  const result = resolveEntities([
    null,
    'not-a-record',
    { id: 'a', name: 'Alice' },
    { id: 'a', name: 'Alice Again' },
    { name: 'Bob' },
  ])
  assert.equal(result.summary.records, 5)
  assert.equal(result.summary.usable, 2)
  assert.equal(result.summary.skipped, 3)
  assert.equal(result.summary.duplicates, 1)
  assert.equal(result.clusters.length, 2)
  assert.equal(result.clusters.some((cluster) => cluster.members.includes('record-5')), true)
})

test('merge chooses the most complete member and lists aliases', () => {
  const records = [
    { id: 'r1', name: 'Alice Smith' },
    { id: 'r2', name: 'A. Smith', email: 'alice@example.com', phone: '13800000000', org: 'Acme' },
    { id: 'r3', name: 'Bob', email: 'bob@example.com' },
  ]
  const result = mergeEntities(records, [{ id: 'c1', members: ['r1', 'r2'] }])
  assert.equal(result.entities.length, 1)
  const entity = result.entities[0]
  assert.equal(entity.id, 'r2')
  assert.equal(entity.name, 'A. Smith')
  assert.equal(entity.email, 'alice@example.com')
  assert.deepEqual(entity.recordIds, ['r1', 'r2'])
  assert.deepEqual(entity.aliases.name, ['Alice Smith'])
  assert.deepEqual(entity.aliases.email, [])
  assert.deepEqual(result.unmatched, ['r3'])
  assert.deepEqual(result.summary, {
    clusters: 1,
    entities: 1,
    unmatched: 1,
    invalidClusters: 0,
    skippedMembers: 0,
    skippedRecords: 0,
  })
})

test('merge counts unknown and duplicate cluster members without failing', () => {
  const records = [{ id: 'r1', name: 'Alice' }, { id: 'r2', name: 'Bob' }]
  const result = mergeEntities(records, [
    { id: 'c1', members: ['r1'] },
    ['r1', 'ghost'],
    ['ghost'],
  ])
  assert.equal(result.entities.length, 1)
  assert.deepEqual(result.unmatched, ['r2'])
  assert.deepEqual(result.summary, {
    clusters: 3,
    entities: 1,
    unmatched: 1,
    invalidClusters: 2,
    skippedMembers: 3,
    skippedRecords: 0,
  })
})

test('merge treats missing clusters and missing records defensively', () => {
  const result = mergeEntities([{ id: 'r1', name: 'Alice' }], null)
  assert.deepEqual(result.entities, [])
  assert.deepEqual(result.unmatched, ['r1'])
  assert.equal(result.summary.clusters, 0)

  const empty = mergeEntities(null, null)
  assert.deepEqual(empty.entities, [])
  assert.deepEqual(empty.unmatched, [])
})

test('a null or blank threshold falls back to the default', () => {
  const records = [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Alice' }]
  assert.equal(resolveEntities(records, { threshold: null }).summary.threshold, 0.7)
  assert.equal(resolveEntities(records, { threshold: '' }).summary.threshold, 0.7)
  assert.equal(resolveEntities(records, { threshold: 0.8 }).summary.threshold, 0.8)
  assert.equal(resolveEntities(records, { threshold: 2 }).summary.threshold, 1)
})
