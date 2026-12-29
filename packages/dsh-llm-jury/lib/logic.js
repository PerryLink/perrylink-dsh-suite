/**
 * Pure multi-model voting logic: collect answers, tally weighted/confidence
 * votes, and summarize consensus. No DSH imports and no filesystem access.
 *
 * Vote shape:
 *   { question, answers: [{ model, answer, confidence, weight? }] }
 */

function asString(value) {
  return typeof value === 'string' ? value : String(value ?? '')
}

function round(value, digits = 4) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function clamp01(value) {
  if (!Number.isFinite(value)) return 0.5
  return Math.min(1, Math.max(0, value))
}

export function answerKey(value) {
  return asString(value).trim().replace(/\s+/g, ' ').toLowerCase()
}

export function normalizeAnswer(input, index = 0) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const confidence = source.confidence === undefined || source.confidence === null || source.confidence === ''
    ? 0.5
    : clamp01(Number(source.confidence))
  const rawWeight = source.weight === undefined || source.weight === null || source.weight === ''
    ? 1
    : Number(source.weight)
  const weight = Number.isFinite(rawWeight) && rawWeight >= 0 ? rawWeight : 1
  return {
    model: asString(source.model).trim() || `model-${index + 1}`,
    answer: asString(source.answer).trim(),
    confidence,
    weight,
  }
}

export function normalizeVote(input) {
  const source = Array.isArray(input) ? { answers: input } : input && typeof input === 'object' ? input : {}
  const answers = Array.isArray(source.answers) ? source.answers : []
  return {
    question: asString(source.question).trim(),
    answers: answers
      .filter((answer) => answer && typeof answer === 'object' && !Array.isArray(answer))
      .map((answer, index) => normalizeAnswer(answer, index))
      .filter((answer) => answer.answer !== ''),
  }
}

/**
 * Append one answer to a vote without mutating the input. An empty answer is
 * ignored (`accepted: false`) so a blank submission cannot join a cluster.
 */
export function collectVote(voteInput, answerInput) {
  const vote = normalizeVote(voteInput)
  const source = answerInput && typeof answerInput === 'object' && !Array.isArray(answerInput) ? answerInput : {}
  const entry = normalizeAnswer(source, vote.answers.length)
  if (!entry.answer) {
    return { question: vote.question, answers: vote.answers, accepted: false }
  }
  return {
    question: vote.question || asString(source.question).trim(),
    answers: [...vote.answers, entry],
    accepted: true,
  }
}

/**
 * Tally a vote. Each answer contributes `weight × confidence` effective
 * weight. Answers are grouped case- and whitespace-insensitively. The winning
 * group's effective-weight share is `agreement`; `disagreement` is its
 * complement.
 */
export function tallyVotes(input) {
  const vote = normalizeVote(input)
  const groups = new Map()
  const models = new Set()
  let totalEffective = 0
  let totalWeight = 0
  for (const answer of vote.answers) {
    models.add(answer.model)
    const effective = answer.weight * answer.confidence
    totalWeight += answer.weight
    totalEffective += effective
    const key = answerKey(answer.answer)
    const group = groups.get(key) ?? {
      key,
      answer: answer.answer,
      count: 0,
      models: [],
      weight: 0,
      confidenceWeighted: 0,
      effectiveWeight: 0,
    }
    group.count += 1
    group.models.push(answer.model)
    group.weight += answer.weight
    group.confidenceWeighted += answer.weight * answer.confidence
    group.effectiveWeight += effective
    groups.set(key, group)
  }

  const ordered = [...groups.values()]
    .map((group) => ({
      answer: group.answer,
      key: group.key,
      count: group.count,
      models: group.models,
      weight: round(group.weight),
      confidence: group.weight > 0 ? round(group.confidenceWeighted / group.weight) : 0,
      effectiveWeight: round(group.effectiveWeight),
      share: totalEffective > 0 ? round(group.effectiveWeight / totalEffective) : 0,
    }))
    .sort((a, b) => (b.effectiveWeight - a.effectiveWeight)
      || (b.count - a.count)
      || a.key.localeCompare(b.key))

  const winner = ordered[0] ?? null
  return {
    question: vote.question,
    answerCount: vote.answers.length,
    modelCount: models.size,
    models: [...models].sort(),
    groups: ordered,
    winner: winner ? { answer: winner.answer, share: winner.share, confidence: winner.confidence } : null,
    confidence: winner?.confidence ?? 0,
    agreement: winner?.share ?? 0,
    disagreement: round(1 - (winner?.share ?? 0)),
    totalWeight: round(totalWeight),
    totalEffectiveWeight: round(totalEffective),
  }
}

function consensusLabel(tally) {
  if (tally.groups.length === 0) return 'none'
  if (tally.groups.length === 1) return 'unanimous'
  if (tally.agreement >= 0.75) return 'strong'
  if (tally.agreement >= 0.5) return 'lean'
  return 'split'
}

/**
 * Summarize a tally: consensus label, winner, dissent clusters, and a short
 * human-readable line. Dissent lists every non-winning answer group.
 */
export function summarizeVotes(input) {
  const tally = tallyVotes(input)
  const dissent = tally.groups.slice(1).map((group) => ({
    answer: group.answer,
    models: group.models,
    share: group.share,
  }))
  const consensus = consensusLabel(tally)
  const summary = tally.winner
    ? `"${tally.winner.answer}" leads with ${(tally.winner.share * 100).toFixed(1)}% effective weight (${consensus}${dissent.length ? `; dissent: ${dissent.map((item) => item.answer).join(', ')}` : ''}).`
    : 'No valid answers to tally.'
  return {
    question: tally.question,
    totalAnswers: tally.answerCount,
    modelCount: tally.modelCount,
    models: tally.models,
    winner: tally.winner?.answer ?? null,
    winnerShare: tally.agreement,
    confidence: tally.confidence,
    disagreement: tally.disagreement,
    consensus,
    dissent,
    groups: tally.groups,
    summary,
  }
}
