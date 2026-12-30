import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import { atlas } from './lib/logic.js'

export const name = 'dsh-context-atlas'
export const inject = ['tools']

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') return null
    throw error
  }
}

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

function topOf(value) {
  const number = Number(value ?? 10)
  if (!Number.isFinite(number)) return 10
  return Math.max(1, Math.min(50, Math.trunc(number)))
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'context_atlas',
    description:
      'Map a transcript\'s context: estimated tokens by role and by markdown section, duplicate paragraphs, compaction events, and trimming recommendations.',
    parameters: {
      transcript: {
        type: 'object',
        additionalProperties: true,
        description: 'Inline transcript: { messages: [{ role, content }], events?: [{ type, content }] }.',
      },
      transcriptPath: { type: 'string', description: 'Path to a transcript JSON file; ignored when transcript is set.' },
      top: { type: 'integer', description: 'Number of top sections to return; defaults to 10.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          totalChars: { type: 'integer', required: true },
          totalTokens: { type: 'integer', required: true },
          messageCount: { type: 'integer', required: true },
          eventCount: { type: 'integer', required: true },
          byRole: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                role: { type: 'string', required: true },
                chars: { type: 'integer', required: true },
                tokens: { type: 'integer', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          bySection: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                section: { type: 'string', required: true },
                chars: { type: 'integer', required: true },
                tokens: { type: 'integer', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          duplicates: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                text: { type: 'string', required: true },
                chars: { type: 'integer', required: true },
                tokens: { type: 'integer', required: true },
                count: { type: 'integer', required: true },
              },
            },
          },
          compactionEvents: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                type: { type: 'string', required: true },
                index: { type: 'integer', required: true },
                chars: { type: 'integer', required: true },
                tokens: { type: 'integer', required: true },
              },
            },
          },
          recommendations: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `context atlas: ~${value.totalTokens} tokens in ${value.messageCount} message(s); top section "${value.bySection[0]?.section ?? 'none'}"; ${value.duplicates.length} duplicate paragraph(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      let transcript = null
      let source = 'inline transcript'
      if (args?.transcript && typeof args.transcript === 'object') {
        transcript = args.transcript
      } else if (typeof args?.transcriptPath === 'string' && args.transcriptPath.trim()) {
        const file = resolveMaybe(args.transcriptPath.trim())
        source = file
        transcript = await readJson(file)
        if (!transcript) throw new Error(`transcript not found or unreadable: ${file}`)
      } else {
        throw new Error('context_atlas requires transcript or transcriptPath')
      }

      const result = atlas(transcript)
      const top = topOf(args?.top)
      return {
        totalChars: result.totalChars,
        totalTokens: result.totalTokens,
        messageCount: result.messageCount,
        eventCount: result.eventCount,
        byRole: result.byRole,
        bySection: result.bySection.slice(0, top),
        duplicates: result.duplicates.slice(0, 5),
        compactionEvents: result.compactionEvents,
        recommendations: result.recommendations,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: args?.transcriptPath ? `Atlas transcript: ${args.transcriptPath}` : 'Atlas inline transcript',
      kind: 'other',
      rawInput: args,
    }),
  }))
}
