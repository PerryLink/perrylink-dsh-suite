import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { registerSuiteTool } from './lib/util.js'
import {
  append,
  tail,
  toCef,
  verifyChain,
} from './lib/logic.js'

export const name = 'dsh-audit-stream'
export const inject = ['tools']

const DEFAULT_STREAM_PATH = '.dsh-audit/stream.jsonl'

async function readJsonl(file) {
  try {
    const text = await fs.readFile(file, 'utf8')
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line)
        } catch {
          return { malformed: true, raw: line }
        }
      })
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
}

async function appendJsonl(file, record) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  await fs.appendFile(file, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 })
}

function resolveMaybe(target) {
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target)
}

function streamFile(args) {
  const raw = typeof args?.streamPath === 'string' && args.streamPath.trim()
    ? args.streamPath.trim()
    : DEFAULT_STREAM_PATH
  return resolveMaybe(raw)
}

function limitOf(value, fallback, max, min = 1) {
  const number = Number(value ?? fallback)
  if (!Number.isFinite(number)) return fallback
  return Math.max(min, Math.min(max, Math.trunc(number)))
}

function auditSummary(chain, extra = {}) {
  return {
    count: chain.count,
    chainValid: chain.valid,
    lastHash: chain.lastHash,
    malformed: chain.malformed,
    problems: chain.problems,
    ...extra,
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'audit_append',
    description:
      'Append one event to the hash-chained JSONL audit stream and return its sequence, hash, chain validity, record count, and last hash.',
    parameters: {
      action: { type: 'string', required: true, description: 'Action being audited, such as read, write, or deny.' },
      type: { type: 'string', description: 'Event type; defaults to event.' },
      actor: { type: 'string', description: 'Actor or agent name; defaults to system.' },
      target: { type: 'string', description: 'Resource the action applied to.' },
      detail: { type: 'object', additionalProperties: true, description: 'Extra JSON detail for the event.' },
      ts: { type: 'string', description: 'ISO-8601 event time; defaults to now.' },
      streamPath: { type: 'string', description: 'JSONL stream path; defaults to .dsh-audit/stream.jsonl.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          seq: { type: 'integer', required: true },
          hash: { type: 'string', required: true },
          prevHash: { type: 'string', required: true },
          count: { type: 'integer', required: true },
          chainValid: { type: 'boolean', required: true },
          lastHash: { type: 'string', required: true },
        },
      },
      render: (args, value) => [{
        type: 'text',
        text: `audit #${value.seq}: ${args?.action ?? 'unknown'} -> ${args?.target || '(none)'} hash ${value.hash.slice(0, 12)}… (${value.chainValid ? 'chain valid' : 'chain broken'}, ${value.count} records)`,
      }],
    },
    async execute(args) {
      const file = streamFile(args)
      const existing = await readJsonl(file)
      const ts = typeof args?.ts === 'string' && args.ts.trim() ? args.ts.trim() : new Date().toISOString()
      const result = append(existing, {
        type: args?.type,
        actor: args?.actor,
        action: args?.action,
        target: args?.target,
        detail: args?.detail,
      }, ts)
      await appendJsonl(file, result.record)
      const chain = verifyChain(result.records)
      return {
        seq: result.record.seq,
        hash: result.record.hash,
        prevHash: result.record.prevHash,
        count: chain.count,
        chainValid: chain.valid,
        lastHash: chain.lastHash,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Append audit: ${args?.action ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'audit_tail',
    description:
      'Read the most recent audit records with chain validity, record count, last hash, and any broken links.',
    parameters: {
      streamPath: { type: 'string', description: 'JSONL stream path; defaults to .dsh-audit/stream.jsonl.' },
      limit: { type: 'integer', description: 'Maximum records to return; defaults to 20.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'integer', required: true },
          returned: { type: 'integer', required: true },
          chainValid: { type: 'boolean', required: true },
          lastHash: { type: 'string', required: true },
          malformed: { type: 'integer', required: true },
          problems: { type: 'array', required: true, items: { type: 'string' } },
          records: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                seq: { type: 'integer' },
                ts: { type: 'string' },
                type: { type: 'string' },
                actor: { type: 'string' },
                action: { type: 'string' },
                target: { type: 'string' },
                detail: { type: 'object', additionalProperties: true },
                prevHash: { type: 'string' },
                hash: { type: 'string' },
                malformed: { type: 'boolean' },
                raw: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `audit tail: ${value.returned}/${value.count} records, ${value.chainValid ? 'chain valid' : `chain broken (${value.problems.length} problem(s))`}, last ${value.lastHash.slice(0, 12)}…`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = streamFile(args)
      const records = await readJsonl(file)
      const chain = verifyChain(records)
      const limit = limitOf(args?.limit, 20, 500)
      const recent = tail(records, limit)
      return auditSummary(chain, { returned: recent.length, records: recent })
    },
    presentCall: () => ({ card: 'generic', title: 'Tail audit stream', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'audit_export',
    description:
      'Export the audit stream as JSONL or simple CEF, with chain validity, record count, and last hash.',
    parameters: {
      streamPath: { type: 'string', description: 'JSONL stream path; defaults to .dsh-audit/stream.jsonl.' },
      format: { type: 'string', enum: ['jsonl', 'cef'], description: 'jsonl (default) or cef.' },
      limit: { type: 'integer', description: 'Export only the last N records; defaults to all.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          format: { type: 'string', required: true },
          count: { type: 'integer', required: true },
          returned: { type: 'integer', required: true },
          chainValid: { type: 'boolean', required: true },
          lastHash: { type: 'string', required: true },
          payload: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `audit export: ${value.returned}/${value.count} records as ${value.format} (${value.chainValid ? 'chain valid' : 'chain broken'})`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = streamFile(args)
      const records = await readJsonl(file)
      const chain = verifyChain(records)
      const format = args?.format === 'cef' ? 'cef' : 'jsonl'
      const limit = limitOf(args?.limit, 0, 10000, 0)
      const selected = limit > 0 ? tail(records, limit) : records
      const payload = format === 'cef'
        ? toCef(selected)
        : selected
          .map((record) => (record?.malformed ? String(record.raw ?? '') : JSON.stringify(record)))
          .join('\n')
      return {
        format,
        count: chain.count,
        returned: selected.length,
        chainValid: chain.valid,
        lastHash: chain.lastHash,
        payload,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Export audit as ${args?.format ?? 'jsonl'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
