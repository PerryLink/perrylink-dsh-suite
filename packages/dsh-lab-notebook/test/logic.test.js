import test from 'node:test'
import assert from 'node:assert/strict'
import { addEntry, exportMarkdown, queryEntries } from '../lib/logic.js'

const now = '2025-01-02T03:04:05.000Z'

test('addEntry assigns id, timestamp, and normalized tags without mutating input', () => {
  const original = []
  const entries = addEntry(original, {
    title: '  Run A  ',
    body: '  baseline  ',
    tags: [' prep ', 'PREP', 'review'],
  }, now)
  assert.equal(original.length, 0)
  assert.equal(entries.length, 1)
  assert.match(entries[0].id, /^lab-[a-z0-9]+$/)
  assert.equal(entries[0].ts, now)
  assert.equal(entries[0].title, 'Run A')
  assert.equal(entries[0].body, 'baseline')
  assert.deepEqual(entries[0].tags, ['prep', 'review'])
  assert.deepEqual(entries[0].attachments, [])
})

test('addEntry keeps explicit timestamps and suffixes duplicate ids', () => {
  const first = addEntry([], { id: 'run-a', ts: '2025-01-01T00:00:00.000Z', title: 'A' }, now)
  const second = addEntry(first, { id: 'run-a', title: 'A again' }, now)
  assert.equal(second.length, 2)
  assert.equal(second[0].id, 'run-a')
  assert.equal(second[1].id, 'run-a-2')
  assert.equal(second[0].ts, '2025-01-01T00:00:00.000Z')
  assert.equal(second[1].ts, now)
})

test('addEntry rejects malformed input and blank titles', () => {
  const entries = addEntry([], null, now)
  assert.deepEqual(entries, [])
  assert.deepEqual(addEntry([], { title: '   ' }, now), [])
  assert.deepEqual(addEntry([], { body: 'no title' }, now), [])
})

test('addEntry splits comma tags and de-duplicates attachments exactly', () => {
  const entries = addEntry([], {
    title: 'T',
    tags: 'a, b; a',
    attachments: ['/tmp/x.csv', '/tmp/x.csv', 'Readme.md'],
  }, now)
  assert.deepEqual(entries[0].tags, ['a', 'b'])
  assert.deepEqual(entries[0].attachments, ['/tmp/x.csv', 'Readme.md'])
})

test('queryEntries matches a tag case-insensitively', () => {
  const entries = [
    addEntry([], { title: 'One', tags: ['Sample'], ts: '2025-01-01T00:00:00.000Z' }, now)[0],
    addEntry([], { title: 'Two', tags: ['baseline'], ts: '2025-01-02T00:00:00.000Z' }, now)[0],
  ]
  const result = queryEntries(entries, { tag: 'sample' })
  assert.equal(result.length, 1)
  assert.equal(result[0].title, 'One')
})

test('queryEntries searches title, body, tags, and attachments', () => {
  const entries = [
    addEntry([], { title: 'Alpha', body: 'first run', ts: '2025-01-01T00:00:00.000Z' }, now)[0],
    addEntry([], { title: 'Beta', body: 'second run', tags: ['gc-ms'], ts: '2025-01-02T00:00:00.000Z' }, now)[0],
  ]
  assert.equal(queryEntries(entries, { text: 'FIRST' }).length, 1)
  assert.equal(queryEntries(entries, { text: 'gc' }).length, 1)
  assert.equal(queryEntries(entries, { text: 'missing' }).length, 0)
})

test('queryEntries applies an inclusive date range and sorts chronologically', () => {
  const entries = [
    addEntry([], { title: 'Late', ts: '2025-01-03T00:00:00.000Z' }, now)[0],
    addEntry([], { title: 'Start', ts: '2025-01-02T00:00:00.000Z' }, now)[0],
    addEntry([], { title: 'Early', ts: '2025-01-01T00:00:00.000Z' }, now)[0],
  ]
  const result = queryEntries(entries, { from: '2025-01-02', to: '2025-01-03' })
  assert.deepEqual(result.map((entry) => entry.title), ['Start', 'Late'])
})

test('queryEntries ignores malformed entries', () => {
  const entries = [
    { malformed: true, raw: 'not json' },
    null,
    { id: 'x', title: 'No timestamp' },
    addEntry([], { title: 'Good', ts: now }, now)[0],
  ]
  assert.equal(queryEntries(entries, {}).length, 1)
  assert.equal(queryEntries(entries, { text: 'good' }).length, 1)
})

test('exportMarkdown renders entries in time order with tags and attachments', () => {
  const entries = [
    addEntry([], { title: 'Second', body: 'body two', ts: '2025-01-02T00:00:00.000Z' }, now)[0],
    addEntry([], { title: 'First', body: 'body one', tags: ['prep'], attachments: ['a.csv'], ts: '2025-01-01T00:00:00.000Z' }, now)[0],
  ]
  const markdown = exportMarkdown(entries)
  assert.match(markdown, /^# Lab notebook/)
  assert.match(markdown, /2 entries\./)
  assert.match(markdown, /- \*\*Tags:\*\* `prep`/)
  assert.match(markdown, /- `a\.csv`/)
  assert.ok(markdown.indexOf('## First') < markdown.indexOf('## Second'))
})

test('exportMarkdown handles an empty notebook', () => {
  const markdown = exportMarkdown([])
  assert.match(markdown, /0 entries\./)
  assert.match(markdown, /_No entries\._/)
  assert.equal(exportMarkdown(null).includes('_No entries._'), true)
})
