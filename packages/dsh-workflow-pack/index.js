import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  listTemplates,
  normalizeWorkflow,
  planWorkflow,
  validateWorkflow,
} from './lib/logic.js'
import { readJson, resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-workflow-pack'
export const inject = ['tools']

const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url))
const BUILTIN_TEMPLATES_DIR = path.join(PACKAGE_DIR, 'templates')

function templatesDir(args) {
  return args?.templatesDir
    ? resolveMaybe(process.cwd(), args.templatesDir)
    : BUILTIN_TEMPLATES_DIR
}

async function loadTemplate(args) {
  if (args?.template && typeof args.template === 'object' && !Array.isArray(args.template)) {
    return { template: args.template, source: 'inline' }
  }
  if (args?.templatePath) {
    const file = resolveMaybe(process.cwd(), args.templatePath)
    const template = await readTemplateJson(file)
    if (!template || typeof template !== 'object') {
      throw new Error(`workflow template not found or invalid: ${file}`)
    }
    return { template, source: file }
  }
  const dir = templatesDir(args)
  const id = String(args?.templateId ?? 'release')
  const file = path.join(dir, `${id}.json`)
  const template = await readTemplateJson(file)
  if (!template || typeof template !== 'object') {
    throw new Error(`workflow template not found: ${file}`)
  }
  return { template: { ...template, id: template.id || id }, source: file }
}

async function readTemplateJson(file) {
  try {
    return await readJson(file, null)
  } catch {
    throw new Error(`workflow template is not valid JSON: ${file}`)
  }
}

async function loadTemplateDirectory(dir) {
  const entries = (await fs.readdir(dir).catch(() => []))
    .filter((entry) => entry.endsWith('.json'))
    .sort()
  const raws = {}
  const malformed = []
  const sourceById = new Map()
  for (const entry of entries) {
    const file = path.join(dir, entry)
    let raw
    try {
      raw = await readJson(file, null)
    } catch {
      malformed.push({
        id: entry.replace(/\.json$/i, ''),
        name: entry.replace(/\.json$/i, ''),
        stepCount: 0,
        valid: false,
        errorCount: 1,
        source: file,
      })
      continue
    }
    if (!raw || typeof raw !== 'object') continue
    raws[entry] = raw
    sourceById.set(String(raw.id || entry.replace(/\.json$/i, '')), file)
  }
  return { raws, sourceById, malformed }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'workflow_pack_list',
    description:
      'List workflow templates in the built-in pack or a custom directory, with step count and structural validity. Returns id, name, step count, and source path for each template.',
    parameters: {
      templatesDir: { type: 'string', description: 'Optional directory of template JSON files; defaults to the packaged templates.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          dir: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          templates: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                name: { type: 'string', required: true },
                stepCount: { type: 'integer', required: true },
                valid: { type: 'boolean', required: true },
                errorCount: { type: 'integer', required: true },
                source: { type: 'string', required: true },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.total === 0
          ? `no workflow templates in ${value.dir}`
          : `workflow templates (${value.total}): ${value.templates.map((item) => `${item.id} (${item.stepCount} steps${item.valid ? '' : ', invalid'})`).join(', ')}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const dir = templatesDir(args)
      const { raws, sourceById, malformed } = await loadTemplateDirectory(dir)
      const templates = [
        ...listTemplates(raws).map((template) => ({
          ...template,
          source: sourceById.get(template.id) ?? path.join(dir, `${template.id}.json`),
        })),
        ...malformed,
      ].sort((a, b) => a.id.localeCompare(b.id))
      return { dir, total: templates.length, templates }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.templatesDir ? `List workflow templates: ${args.templatesDir}` : 'List workflow templates',
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'workflow_plan',
    description:
      'Load a workflow template and return its topological plan: ordered layers of independent steps, total order, cycles, and blocked steps. Resolves a template id, a template path, or an inline…',
    parameters: {
      templateId: { type: 'string', description: 'Template id from the templates directory; defaults to release.' },
      templatePath: { type: 'string', description: 'Path to a template JSON file; overrides templateId.' },
      template: { type: 'object', additionalProperties: true, description: 'Inline template object; overrides templateId and templatePath.' },
      templatesDir: { type: 'string', description: 'Optional template directory; defaults to the packaged templates.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          id: { type: 'string', required: true },
          name: { type: 'string', required: true },
          valid: { type: 'boolean', required: true },
          totalSteps: { type: 'integer', required: true },
          layers: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                level: { type: 'integer', required: true },
                steps: {
                  type: 'array',
                  required: true,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      id: { type: 'string', required: true },
                      title: { type: 'string', required: true },
                      dependsOn: { type: 'array', required: true, items: { type: 'string' } },
                      inputs: { type: 'array', required: true, items: { type: 'string' } },
                    },
                  },
                },
              },
            },
          },
          order: { type: 'array', required: true, items: { type: 'string' } },
          cycles: { type: 'array', required: true, items: { type: 'string' } },
          blocked: { type: 'array', required: true, items: { type: 'string' } },
          missingDependencies: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                stepId: { type: 'string', required: true },
                dependency: { type: 'string', required: true },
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
                stepId: { type: 'string' },
                count: { type: 'integer' },
                dependency: { type: 'string' },
                cycle: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `${value.id || 'workflow'}: ${value.totalSteps} steps in ${value.layers.length} layers${value.valid ? '' : ' — invalid'}${value.blocked.length ? `; blocked: ${value.blocked.join(', ')}` : ''}`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { template, source } = await loadTemplate(args)
      return { source, ...planWorkflow(template) }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Plan workflow: ${args?.templateId ?? args?.templatePath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'workflow_validate',
    description:
      'Validate a workflow template for duplicate step ids, unknown dependencies, and dependency cycles. Returns a valid flag and one error object per problem.',
    parameters: {
      templateId: { type: 'string', description: 'Template id from the templates directory; defaults to release.' },
      templatePath: { type: 'string', description: 'Path to a template JSON file; overrides templateId.' },
      template: { type: 'object', additionalProperties: true, description: 'Inline template object; overrides templateId and templatePath.' },
      templatesDir: { type: 'string', description: 'Optional template directory; defaults to the packaged templates.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          id: { type: 'string', required: true },
          valid: { type: 'boolean', required: true },
          stepCount: { type: 'integer', required: true },
          errors: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                code: { type: 'string', required: true },
                message: { type: 'string', required: true },
                stepId: { type: 'string' },
                count: { type: 'integer' },
                dependency: { type: 'string' },
                cycle: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `${value.id || 'workflow'}: ${value.valid ? 'valid' : `invalid (${value.errors.length} error${value.errors.length === 1 ? '' : 's'})`} — ${value.stepCount} steps`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const { template, source } = await loadTemplate(args)
      const validation = validateWorkflow(template)
      return { source, ...validation }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Validate workflow: ${args?.templateId ?? args?.templatePath ?? 'inline'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
