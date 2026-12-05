import test from 'node:test'
import assert from 'node:assert/strict'
import {
  answerKey,
  collectVote,
  normalizeAnswer,
  summarizeVotes,
  tallyVotes,
} from '../lib/logic.js'

test('collectVote appends a normalized answer without mutating the input', () => {
  const original = {
    question: 'Ship it?',
    answers: [{ model: 'a', answer: 'Yes', confidence: 1 }],
  }
  const updated = collectVote(original, { model: 'b', answer: ' No ', confidence: 0.8, weight: 2 })
  assert.equal(updated.accepted, true)
  assert.equal(updated.answers.length, 2)
  assert.deepEqual(updated.answers[1], { model: 'b', answer: 'No', confidence: 0.8, weight: 2 })
  assert.equal(original.answers.length, 1)
})

test('collectVote creates a vote and carries an entry question', () => {
  const created = collectVote(null, { question: 'Pick one', model: 'm', answer: 'A', confidence: 2 })
  assert.equal(created.question, 'Pick one')
  assert.equal(created.accepted, true)
  assert.equal(created.answers[0].confidence, 1)
  assert.equal(created.answers[0].weight, 1)
})

test('collectVote ignores blank answers', () => {
  const ignored = collectVote({ question: 'Q', answers: [] }, { model: 'm', answer: '   ' })
  assert.equal(ignored.accepted, false)
  assert.deepEqual(ignored.answers, [])
})

test('normalizeAnswer clamps confidence and repairs invalid weight', () => {
  assert.deepEqual(normalizeAnswer({ model: '', answer: 'x', confidence: -1, weight: -3 }), {
    model: 'model-1',
    answer: 'x',
    confidence: 0,
    weight: 1,
  })
  assert.equal(normalizeAnswer({ answer: 'x', confidence: 7 }).confidence, 1)
  assert.equal(normalizeAnswer({ answer: 'x', confidence: 'bad' }).confidence, 0.5)
  assert.equal(answerKey('  A   B '), 'a b')
})

test('tallyVotes picks the majority and reports agreement and disagreement', () => {
  const tally = tallyVotes({
    question: 'Ship it?',
    answers: [
      { model: 'a', answer: 'Yes', confidence: 1 },
      { model: 'b', answer: 'yes', confidence: 1 },
      { model: 'c', answer: 'No', confidence: 1 },
    ],
  })
  assert.equal(tally.winner.answer, 'Yes')
  assert.equal(tally.groups[0].count, 2)
  assert.equal(tally.groups[0].models.length, 2)
  assert.equal(tally.agreement, 0.6667)
  assert.equal(tally.disagreement, 0.3333)
  assert.equal(tally.modelCount, 3)
  assert.deepEqual(tally.models, ['a', 'b', 'c'])
})

test('tallyVotes lets weight flip the winner', () => {
  const tally = tallyVotes({
    question: 'Q',
    answers: [
      { model: 'a', answer: 'Yes', confidence: 1, weight: 1 },
      { model: 'b', answer: 'Yes', confidence: 1, weight: 1 },
      { model: 'c', answer: 'No', confidence: 1, weight: 5 },
    ],
  })
  assert.equal(tally.winner.answer, 'No')
  assert.equal(tally.winner.share, 0.7143)
  assert.equal(tally.groups[0].effectiveWeight, 5)
})

test('tallyVotes multiplies weight by confidence', () => {
  const tally = tallyVotes({
    question: 'Q',
    answers: [
      { model: 'a', answer: 'Yes', confidence: 0.2 },
      { model: 'b', answer: 'Yes', confidence: 0.2 },
      { model: 'c', answer: 'No', confidence: 1 },
    ],
  })
  assert.equal(tally.winner.answer, 'No')
  assert.equal(tally.groups[0].effectiveWeight, 1)
  assert.equal(tally.totalEffectiveWeight, 1.4)
  assert.equal(tally.winner.share, 0.7143)
})

test('three distinct answers produce a three-way split', () => {
  const tally = tallyVotes({
    question: 'Q',
    answers: [
      { model: 'a', answer: 'A' },
      { model: 'b', answer: 'B' },
      { model: 'c', answer: 'C' },
    ],
  })
  assert.equal(tally.groups.length, 3)
  assert.equal(tally.winner.share, 0.3333)
  assert.equal(tally.disagreement, 0.6667)
})

test('summarizeVotes labels strong consensus and lists dissent', () => {
  const summary = summarizeVotes({
    question: 'Q',
    answers: [
      { model: 'a', answer: 'Yes' },
      { model: 'b', answer: 'Yes' },
      { model: 'c', answer: 'Yes' },
      { model: 'd', answer: 'No' },
    ],
  })
  assert.equal(summary.consensus, 'strong')
  assert.equal(summary.winner, 'Yes')
  assert.equal(summary.winnerShare, 0.75)
  assert.deepEqual(summary.dissent.map((item) => item.answer), ['No'])
  assert.match(summary.summary, /^"Yes" leads with 75\.0%/)
})

test('summarizeVotes labels unanimity, lean, and split', () => {
  assert.equal(summarizeVotes({ answers: [{ model: 'a', answer: 'Yes' }] }).consensus, 'unanimous')
  assert.equal(summarizeVotes({
    answers: [
      { model: 'a', answer: 'Yes' },
      { model: 'b', answer: 'Yes' },
      { model: 'c', answer: 'No' },
    ],
  }).consensus, 'lean')
  assert.equal(summarizeVotes({
    answers: [
      { model: 'a', answer: 'A' },
      { model: 'b', answer: 'B' },
      { model: 'c', answer: 'C' },
    ],
  }).consensus, 'split')
})

test('tally and summary are defensive about empty or malformed votes', () => {
  const empty = tallyVotes(null)
  assert.deepEqual(empty.groups, [])
  assert.equal(empty.winner, null)
  assert.equal(empty.agreement, 0)
  assert.equal(empty.disagreement, 1)

  const filtered = tallyVotes({
    answers: [null, { model: 'a', answer: '   ' }, { model: 'b', answer: 'X' }],
  })
  assert.equal(filtered.answerCount, 1)
  assert.equal(filtered.winner.answer, 'X')

  const summary = summarizeVotes({ question: 'Q', answers: [] })
  assert.equal(summary.winner, null)
  assert.equal(summary.consensus, 'none')
  assert.match(summary.summary, /No valid answers/)
})
