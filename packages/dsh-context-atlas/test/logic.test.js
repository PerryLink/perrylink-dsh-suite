import test from 'node:test'
import assert from 'node:assert/strict'
import {
  asText,
  atlas,
  CHARS_PER_TOKEN,
} from '../lib/logic.js'

test('atlas totals chars and groups messages by role', () => {
  const result = atlas({
    messages: [
      { role: 'system', content: 's'.repeat(40) },
      { role: 'user', content: 'u'.repeat(100) },
      { role: 'assistant', content: 'a'.repeat(40) },
    ],
    events: [{ type: 'tool', content: 'e'.repeat(20) }],
  })
  assert.equal(CHARS_PER_TOKEN, 4)
  assert.equal(result.totalChars, 200)
  assert.equal(result.totalTokens, 50)
  assert.equal(result.messageCount, 3)
  assert.equal(result.eventCount, 1)
  assert.deepEqual(result.byRole, [
    { role: 'user', chars: 100, tokens: 25, count: 1 },
    { role: 'assistant', chars: 40, tokens: 10, count: 1 },
    { role: 'system', chars: 40, tokens: 10, count: 1 },
  ])
})

test('atlas groups markdown sections and preamble by role', () => {
  const result = atlas({
    messages: [
      { role: 'system', content: 'Intro line\n\n# Plan\nDo the work.' },
      { role: 'user', content: '# Plan\nAdd tests.' },
      { role: 'user', content: '## Risks\nNone.' },
    ],
  })
  const plan = result.bySection.find((section) => section.section === 'Plan')
  const risks = result.bySection.find((section) => section.section === 'Risks')
  const preamble = result.bySection.find((section) => section.section === 'role:system (preamble)')
  assert.equal(plan.count, 2)
  assert.equal(plan.chars, '# Plan\nDo the work.'.length + '# Plan\nAdd tests.'.length)
  assert.equal(risks.count, 1)
  assert.equal(preamble.chars, 'Intro line\n'.length)
  assert.equal(result.bySection[0].section, 'Plan')
})

test('atlas falls back to role sections when there are no headings', () => {
  const result = atlas({
    messages: [
      { role: 'user', content: 'plain text' },
      { role: 'tool', content: 'tool output' },
    ],
  })
  assert.deepEqual(result.bySection.map((section) => section.section), ['role:tool', 'role:user'])
  assert.equal(result.bySection[0].chars, 'tool output'.length)
})

test('atlas detects repeated paragraphs with normalized whitespace', () => {
  const repeated = 'This paragraph is intentionally long enough to be counted as a duplicate.'
  const result = atlas({
    messages: [
      { role: 'user', content: `${repeated}\n\n${repeated}` },
      { role: 'assistant', content: repeated.replace(/ intentionally/, '  intentionally') },
      { role: 'user', content: 'TODO\n\nTODO' },
    ],
  })
  assert.equal(result.duplicates.length, 1)
  assert.equal(result.duplicates[0].count, 3)
  assert.equal(result.duplicates[0].chars, repeated.length)
  assert.equal(result.duplicates[0].tokens, Math.ceil(repeated.length / 4))
  assert.equal(result.recommendations.some((item) => item.includes('duplicate paragraph')), true)
})

test('atlas lists compaction events only', () => {
  const result = atlas({
    messages: [{ role: 'system', content: 'hello' }],
    events: [
      { type: 'compaction', content: 'summary' },
      { type: 'tool', content: 'ran a tool' },
      { type: 'summarize', content: 'older turns' },
    ],
  })
  assert.equal(result.compactionEvents.length, 2)
  assert.deepEqual(result.compactionEvents.map((event) => event.type), ['compaction', 'summarize'])
  assert.deepEqual(result.compactionEvents.map((event) => event.index), [0, 2])
  assert.equal(result.compactionEvents[0].tokens, 2)
  assert.equal(result.recommendations.some((item) => item.includes('compaction event')), true)
})

test('atlas always returns at least three recommendations', () => {
  const empty = atlas(null)
  assert.equal(empty.totalChars, 0)
  assert.equal(empty.totalTokens, 0)
  assert.equal(empty.recommendations.length >= 3, true)
  assert.equal(atlas({}).recommendations.length >= 3, true)
})

test('atlas tolerates malformed transcripts and block content', () => {
  const result = atlas({
    messages: [
      null,
      42,
      { role: 'user', content: { text: 'abc' } },
      { content: ['a', { type: 'text', text: 'b' }] },
    ],
    events: [null, { type: 'tool' }],
  })
  assert.equal(result.messageCount, 2)
  assert.equal(result.eventCount, 1)
  assert.equal(result.totalChars, 6)
  assert.equal(result.byRole.some((entry) => entry.role === 'unknown'), true)
  assert.deepEqual(asText(['a', { type: 'text', text: 'b' }]), 'a\nb')
  assert.equal(asText(null), '')
})

test('atlas rounds token estimates up', () => {
  const result = atlas({ messages: [{ role: 'user', content: 'abcde' }] })
  assert.equal(result.totalChars, 5)
  assert.equal(result.totalTokens, 2)
  assert.equal(result.byRole[0].tokens, 2)
})
