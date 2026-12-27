import { defineTool } from '@deepseek-ai/dsh-tools'
import { planRace, scoreRace, summarizeRace } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-race'
export const inject = ['tools']

const DEFAULT_RACES_PATH = '.dsh-race/races.json'

function racesFrom(data) {
  if (Array.isArray(data)) return data.filter((race) => race && typeof race === 'object')
  if (data && typeof data === 'object' && Array.isArray(data.races)) {
    return data.races.filter((race) => race && typeof race === 'object')
  }
  if (data && typeof data === 'object' && Array.isArray(data.models)) return [data]
  return []
}

async function loadRace(args) {
  if (args?.race && typeof args.race === 'object' && !Array.isArray(args.race)) {
    return { race: args.race, source: 'inline' }
  }
  const file = resolveMaybe(process.cwd(), args?.path ?? DEFAULT_RACES_PATH)
  const races = racesFrom(await readJson(file, null))
  if (races.length === 0) {
    throw new Error(`no races found in ${file}`)
  }
  if (args?.raceId) {
    const id = String(args.raceId)
    const found = races.find((race) => String(race?.id ?? '') === id || String(race?.task ?? '') === id)
    if (!found) throw new Error(`race not found: ${id} (${file})`)
    return { race: found, source: file }
  }
  return { race: races[0], source: file }
}

export function apply(ctx) {
  if (ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'race_plan',
    description:
      'Expand a multi-model race into concrete runs: one run per model × prompt, with per-run cost and the estimated total cost. Reads .dsh-race/races.json, an explicit path, or an inline race.',
    parameters: {
      raceId: { type: 'string', description: 'Race id or task from the races file; defaults to the first race.' },
      race: { type: 'object', additionalProperties: true, description: 'Inline race object; overrides raceId and path.' },
      path: { type: 'string', description: 'Races JSON path; defaults to .dsh-race/races.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          id: { type: 'string', required: true },
          task: { type: 'string', required: true },
          modelCount: { type: 'integer', required: true },
          promptCount: { type: 'integer', required: true },
          runs: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
          estimatedCost: { type: 'number', required: true },
          cheapestModel: { type: 'string', required: true },
          highestQualityModel: { type: 'string', required: true },
          models: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
          prompts: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `${value.task}: ${value.modelCount} models × ${value.promptCount} prompts = ${value.runs.length} runs; estimated cost ${value.estimatedCost}${value.cheapestModel ? `; cheapest ${value.cheapestModel}` : ''}`,
      }],
    },
    async execute(args) {
      const { race, source } = await loadRace(args)
      const plan = planRace(race)
      return {
        source,
        ...plan,
        cheapestModel: plan.cheapestModel ?? '',
        highestQualityModel: plan.highestQualityModel ?? '',
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Plan race: ${args?.raceId ?? args?.race?.task ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'race_score',
    description:
      'Score model results against a weighted rubric and rank them. Missing rubric scores count as zero; ties break by lower model cost, then model name. Returns the ranking plus a summary with winner and score gap.',
    parameters: {
      results: {
        type: 'array',
        required: true,
        description: 'Per-model results: [{ model, scores: { criterion: number } }].',
        items: { type: 'object', additionalProperties: true },
      },
      rubric: {
        type: 'object',
        additionalProperties: true,
        description: 'Rubric { criteria: [{ id, weight, max }] } or { weights: { id: weight }, max }. Defaults to inferred criteria with weight 1 and max 10.',
      },
      raceId: { type: 'string', description: 'Race id or task from the races file; defaults to the first race.' },
      race: { type: 'object', additionalProperties: true, description: 'Inline race object; overrides raceId and path.' },
      path: { type: 'string', description: 'Races JSON path; defaults to .dsh-race/races.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          task: { type: 'string', required: true },
          rubric: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
          ranking: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
          winner: { type: 'string', required: true },
          evaluated: { type: 'integer', required: true },
          missing: { type: 'array', required: true, items: { type: 'string' } },
          summary: { type: 'object', required: true, additionalProperties: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.ranking.length === 0
          ? `race score: no evaluated results${value.missing.length ? `; missing ${value.missing.join(', ')}` : ''}`
          : `race score: ${value.winner} first at ${value.ranking[0].score}/100 (${value.evaluated} evaluated${value.missing.length ? `, missing ${value.missing.join(', ')}` : ''})`,
      }],
    },
    async execute(args) {
      const { race, source } = await loadRace(args)
      const score = scoreRace(race, args?.results ?? [], args?.rubric)
      return {
        source,
        task: score.task,
        rubric: score.rubric,
        ranking: score.ranking,
        winner: score.winner ?? '',
        evaluated: score.evaluated,
        missing: score.missing,
        summary: summarizeRace(race, score),
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Score race: ${args?.raceId ?? args?.race?.task ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
