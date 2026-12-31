import { defineTool } from '@deepseek-ai/dsh-tools'
import { collectVote, summarizeVotes, tallyVotes } from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-llm-jury'
export const inject = ['tools']

const DEFAULT_VOTES_PATH = '.dsh-vote/votes.json'

function votesFrom(data) {
  if (Array.isArray(data)) return data.filter((vote) => vote && typeof vote === 'object')
  if (data && typeof data === 'object' && Array.isArray(data.votes)) {
    return data.votes.filter((vote) => vote && typeof vote === 'object')
  }
  return []
}

async function loadStore(file) {
  const data = await readJson(file, { version: 1, votes: [] })
  return { version: 1, votes: votesFrom(data) }
}

function findVote(votes, question) {
  const target = question.trim()
  return votes.findIndex((vote) => String(vote?.question ?? '').trim() === target)
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'vote_collect',
    description:
      'Append one model answer to a question in .dsh-vote/votes.json. Normalizes confidence to 0..1 and weight to a non-negative number; blank answers are rejected. One vote bucket is kept per question.',
    parameters: {
      question: { type: 'string', required: true, description: 'Question the answer belongs to.' },
      model: { type: 'string', required: true, description: 'Model or voter name.' },
      answer: { type: 'string', required: true, description: 'Answer text; blank answers are rejected.' },
      confidence: { type: 'number', description: 'Self-reported confidence from 0 to 1; defaults to 0.5.' },
      weight: { type: 'number', description: 'Optional voting weight; defaults to 1.' },
      path: { type: 'string', description: 'Votes JSON path; defaults to .dsh-vote/votes.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string', required: true },
          question: { type: 'string', required: true },
          model: { type: 'string', required: true },
          answer: { type: 'string', required: true },
          confidence: { type: 'number', required: true },
          weight: { type: 'number', required: true },
          totalAnswers: { type: 'integer', required: true },
          totalQuestions: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `vote collected: ${value.model} → "${value.answer}" (confidence ${value.confidence}) — ${value.totalAnswers} answers for "${value.question}"`,
      }],
    },
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_VOTES_PATH)
      const question = String(args.question).trim()
      if (!question) throw new Error('question must not be empty')
      const store = await loadStore(file)
      const index = findVote(store.votes, question)
      const existing = index >= 0 ? store.votes[index] : { question, answers: [] }
      const updated = collectVote(existing, {
        model: args.model,
        answer: args.answer,
        confidence: args.confidence,
        weight: args.weight,
      })
      if (!updated.accepted) throw new Error('answer must not be empty')
      if (index >= 0) store.votes[index] = updated
      else store.votes.push(updated)
      await writeJson(file, store)
      const collected = updated.answers.at(-1)
      return {
        path: file,
        question: updated.question,
        model: collected.model,
        answer: collected.answer,
        confidence: collected.confidence,
        weight: collected.weight,
        totalAnswers: updated.answers.length,
        totalQuestions: store.votes.length,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Collect vote: ${args.model} on ${args.question}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'vote_tally',
    description:
      'Tally stored votes with weight × confidence, cluster equivalent answers, and report the winner, agreement, disagreement, and dissent. Tallies one question when question is set, otherwise every…',
    parameters: {
      question: { type: 'string', description: 'Question to tally; omitted means every stored question.' },
      path: { type: 'string', description: 'Votes JSON path; defaults to .dsh-vote/votes.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string', required: true },
          totalQuestions: { type: 'integer', required: true },
          tallied: { type: 'integer', required: true },
          tallies: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                question: { type: 'string', required: true },
                tally: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    question: { type: 'string', required: true },
                    answerCount: { type: 'integer', required: true },
                    modelCount: { type: 'integer', required: true },
                    models: { type: 'array', required: true, items: { type: 'string' } },
                    groups: {
                      type: 'array',
                      required: true,
                      items: {
                        type: 'object',
                        additionalProperties: false,
                        properties: {
                          answer: { type: 'string', required: true },
                          key: { type: 'string', required: true },
                          count: { type: 'integer', required: true },
                          models: { type: 'array', required: true, items: { type: 'string' } },
                          weight: { type: 'number', required: true },
                          confidence: { type: 'number', required: true },
                          effectiveWeight: { type: 'number', required: true },
                          share: { type: 'number', required: true },
                        },
                      },
                    },
                    winner: {
                      required: true,
                      oneOf: [
                        {
                          type: 'object',
                          additionalProperties: false,
                          properties: {
                            answer: { type: 'string', required: true },
                            share: { type: 'number', required: true },
                            confidence: { type: 'number', required: true },
                          },
                        },
                        { type: 'null' },
                      ],
                    },
                    confidence: { type: 'number', required: true },
                    agreement: { type: 'number', required: true },
                    disagreement: { type: 'number', required: true },
                    totalWeight: { type: 'number', required: true },
                    totalEffectiveWeight: { type: 'number', required: true },
                  },
                },
                summary: {
                  type: 'object',
                  required: true,
                  additionalProperties: false,
                  properties: {
                    question: { type: 'string', required: true },
                    totalAnswers: { type: 'integer', required: true },
                    modelCount: { type: 'integer', required: true },
                    models: { type: 'array', required: true, items: { type: 'string' } },
                    winner: { required: true, oneOf: [{ type: 'string' }, { type: 'null' }] },
                    winnerShare: { type: 'number', required: true },
                    confidence: { type: 'number', required: true },
                    disagreement: { type: 'number', required: true },
                    consensus: { type: 'string', required: true },
                    dissent: {
                      type: 'array',
                      required: true,
                      items: {
                        type: 'object',
                        additionalProperties: false,
                        properties: {
                          answer: { type: 'string', required: true },
                          models: { type: 'array', required: true, items: { type: 'string' } },
                          share: { type: 'number', required: true },
                        },
                      },
                    },
                    groups: {
                      type: 'array',
                      required: true,
                      items: {
                        type: 'object',
                        additionalProperties: false,
                        properties: {
                          answer: { type: 'string', required: true },
                          key: { type: 'string', required: true },
                          count: { type: 'integer', required: true },
                          models: { type: 'array', required: true, items: { type: 'string' } },
                          weight: { type: 'number', required: true },
                          confidence: { type: 'number', required: true },
                          effectiveWeight: { type: 'number', required: true },
                          share: { type: 'number', required: true },
                        },
                      },
                    },
                    summary: { type: 'string', required: true },
                  },
                },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.tallied === 0
          ? 'vote tally: no votes recorded'
          : `vote tally: ${value.tallies.map((item) => `${item.summary.question || 'question'} → ${item.summary.winner ?? 'no valid answers'} (${Math.round(item.summary.winnerShare * 100)}%, ${item.summary.consensus})`).join('; ')}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_VOTES_PATH)
      const store = await loadStore(file)
      let selected = store.votes
      if (args?.question) {
        const index = findVote(store.votes, String(args.question))
        if (index < 0) throw new Error(`no votes recorded for question: ${args.question}`)
        selected = [store.votes[index]]
      }
      const tallies = selected.map((vote) => ({
        question: String(vote?.question ?? ''),
        tally: tallyVotes(vote),
        summary: summarizeVotes(vote),
      }))
      return {
        path: file,
        totalQuestions: store.votes.length,
        tallied: tallies.length,
        tallies,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.question ? `Tally votes: ${args.question}` : 'Tally all votes',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
