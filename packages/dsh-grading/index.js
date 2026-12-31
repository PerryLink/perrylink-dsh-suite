import { defineTool } from '@deepseek-ai/dsh-tools'
import { gradeSubmission, validateRubric } from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-grading'
export const inject = ['tools']

const NULLABLE_NUMBER = { oneOf: [{ type: 'number' }, { type: 'null' }] }
const NULLABLE_STRING = { oneOf: [{ type: 'string' }, { type: 'null' }] }

async function loadRubric(args) {
  if (args?.rubric && typeof args.rubric === 'object' && !Array.isArray(args.rubric)) {
    return args.rubric
  }
  if (typeof args?.rubricPath === 'string' && args.rubricPath.trim()) {
    return readJson(resolveMaybe(process.cwd(), args.rubricPath.trim()), null)
  }
  throw new Error('a rubric is required: pass rubric (inline object) or rubricPath (JSON file)')
}

async function loadSubmission(args) {
  if (args?.submission && typeof args.submission === 'object' && !Array.isArray(args.submission)) {
    return args.submission
  }
  if (typeof args?.submissionPath === 'string' && args.submissionPath.trim()) {
    return readJson(resolveMaybe(process.cwd(), args.submissionPath.trim()), null)
  }
  throw new Error('a submission is required: pass submission (inline object) or submissionPath (JSON file)')
}

async function loadScores(args) {
  if (args?.scores !== undefined && args.scores !== null) return args.scores
  if (typeof args?.scoresPath === 'string' && args.scoresPath.trim()) {
    return readJson(resolveMaybe(process.cwd(), args.scoresPath.trim()), undefined)
  }
  return undefined
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'grade_submission',
    description:
      'Grade one submission against a rubric. With scores (id→score map or an array of { id, score, comment }), returns clamped weighted totals, percentage, level, pending criteria, and feedback.',
    parameters: {
      submission: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline submission: { id, text, answers? }.',
      },
      submissionPath: {
        type: 'string',
        description: 'Path to a submission JSON file; ignored when submission is set.',
      },
      rubric: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline rubric: { criteria: [{ id, name, weight, maxScore, description }] }.',
      },
      rubricPath: {
        type: 'string',
        description: 'Path to a rubric JSON file; ignored when rubric is set.',
      },
      scores: {
        type: 'json',
        description: 'Scores as { criterionId: score } or [{ id, score, comment }]. Omit to get a scoring sheet.',
      },
      scoresPath: {
        type: 'string',
        description: 'Path to a scores JSON file; ignored when scores is set.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          submissionId: { type: 'string', required: true },
          graded: { type: 'boolean', required: true },
          complete: { type: 'boolean', required: true },
          percentage: { ...NULLABLE_NUMBER, required: true },
          level: { ...NULLABLE_STRING, required: true },
          totalScore: { ...NULLABLE_NUMBER, required: true },
          maxTotal: { ...NULLABLE_NUMBER, required: true },
          criteriaCount: { type: 'integer', required: true },
          scoredCriteria: { type: 'integer', required: true },
          totalWeight: { type: 'number', required: true },
          pending: { type: 'array', required: true, items: { type: 'string' } },
          byCriterion: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                weight: { type: 'number', required: true },
                maxScore: { type: 'number', required: true },
                score: { ...NULLABLE_NUMBER, required: true },
                weighted: { ...NULLABLE_NUMBER, required: true },
                status: { type: 'string', required: true },
                comment: { type: 'string', required: true },
                answer: { type: 'string' },
              },
            },
          },
          ignoredScores: { type: 'array', required: true, items: { type: 'string' } },
          rubricErrors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                criterionId: { type: 'string' },
              },
            },
          },
          warnings: { type: 'array', required: true, items: { type: 'string' } },
          feedbackSummary: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.graded
          ? `grade_submission: ${value.submissionId} — ${value.percentage}/100 (${value.level}), ${value.scoredCriteria}/${value.criteriaCount} criteria scored`
          : `grade_submission: ${value.submissionId} — scoring sheet, ${value.pending.length} criterion/criteria pending`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const [submission, rubric, scores] = await Promise.all([
        loadSubmission(args),
        loadRubric(args),
        loadScores(args),
      ])
      return gradeSubmission(submission, rubric, scores)
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Grade submission: ${args?.submission?.id ?? args?.submissionPath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'grade_rubric',
    description:
      'Validate a grading rubric and list its criteria with normalized weights and maximum scores. Returns errors for missing ids, duplicates, or non-positive weights/maxScore.',
    parameters: {
      action: {
        type: 'string',
        enum: ['validate', 'list'],
        description: 'validate (default) or list (same data, list framing).',
      },
      rubric: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline rubric: { criteria: [{ id, name, weight, maxScore, description }] }.',
      },
      rubricPath: {
        type: 'string',
        description: 'Path to a rubric JSON file; ignored when rubric is set.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          action: { type: 'string', required: true },
          id: { type: 'string', required: true },
          name: { type: 'string', required: true },
          valid: { type: 'boolean', required: true },
          criteriaCount: { type: 'integer', required: true },
          totalWeight: { type: 'number', required: true },
          maxTotal: { type: 'number', required: true },
          criteria: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                weight: { type: 'number', required: true },
                maxScore: { type: 'number', required: true },
                description: { type: 'string', required: true },
              },
            },
          },
          errors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                criterionId: { type: 'string' },
              },
            },
          },
          warnings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                criterionId: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `grade_rubric: ${value.valid ? 'valid' : 'invalid'} — ${value.criteriaCount} criterion/criteria, total weight ${value.totalWeight}, ${value.errors.length} error(s), ${value.warnings.length} warning(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const validation = validateRubric(await loadRubric(args))
      return {
        action: args?.action === 'list' ? 'list' : 'validate',
        id: validation.id,
        name: validation.name,
        valid: validation.valid,
        criteriaCount: validation.criteria.length,
        totalWeight: validation.totalWeight,
        maxTotal: validation.maxTotal,
        criteria: validation.criteria,
        errors: validation.errors,
        warnings: validation.warnings,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Rubric ${args?.action ?? 'validate'}: ${args?.rubricPath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
