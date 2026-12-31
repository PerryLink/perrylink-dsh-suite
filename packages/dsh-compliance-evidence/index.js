import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  collectEvidence,
  defaultControls,
  gaps,
  normalizeControls,
  toMarkdown,
} from './lib/logic.js'
import { readJson, readJsonl, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-compliance-evidence'
export const inject = ['tools']

const DEFAULT_CONTROLS_PATH = '.dsh-compliance-evidence/controls.json'

async function loadControls(args) {
  if (!args?.controlsPath) return defaultControls()
  const file = resolveMaybe(process.cwd(), args.controlsPath)
  const value = await readJson(file, null)
  if (!value) throw new Error(`controls file not found or invalid: ${file}`)
  const controls = normalizeControls(value)
  if (controls.length === 0) throw new Error(`controls file has no controls: ${file}`)
  return controls
}

async function scanEvidenceDir(dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error && error.code === 'ENOENT') throw new Error(`evidence directory not found: ${dir}`)
    throw error
  }
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.jsonl'))
    .map((entry) => entry.name)
    .sort()

  const records = []
  for (const file of files) {
    const rows = await readJsonl(path.join(dir, file))
    for (const row of rows) {
      if (row && typeof row === 'object' && row.malformed !== true) {
        records.push({ ...row, sourceFile: row.sourceFile ?? file })
      } else {
        records.push(row)
      }
    }
  }
  return { files, records }
}

function gapOutput(report) {
  return {
    gapCount: report.incomplete,
    coveredControls: report.covered,
    gaps: report.gaps,
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'evidence_collect',
    description:
      'Scan a directory of JSONL audit records, map each record to SOC 2, ISO 27001, or MLPS controls, and return an evidence pack with per-item SHA-256, a pack digest, gaps, and Markdown. Optionally…',
    parameters: {
      evidenceDir: { type: 'string', required: true, description: 'Directory containing *.jsonl evidence records.' },
      controlsPath: { type: 'string', description: `Control definitions JSON; defaults to eight built-in controls. Example: ${DEFAULT_CONTROLS_PATH}.` },
      outputPath: { type: 'string', description: 'Optional path to write the evidence pack JSON.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          generatedAt: { type: 'string', required: true },
          sha256: { type: 'string', required: true },
          recordCount: { type: 'integer', required: true },
          controlCount: { type: 'integer', required: true },
          itemCount: { type: 'integer', required: true },
          files: { type: 'array', required: true, items: { type: 'string' } },
          gapCount: { type: 'integer', required: true },
          coveredControls: { type: 'integer', required: true },
          gaps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                framework: { type: 'string', required: true },
                title: { type: 'string', required: true },
                status: { type: 'string', required: true, enum: ['missing', 'partial'] },
                coveredEvidence: { type: 'array', required: true, items: { type: 'string' } },
                missingEvidence: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          markdown: { type: 'string', required: true },
          outputPath: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `evidence: ${value.itemCount} items from ${value.recordCount} records (${value.files.length} files); ${value.controlCount} controls, ${value.coveredControls} covered, ${value.gapCount} incomplete; sha256 ${value.sha256.slice(0, 12)}…`,
      }],
    },
    isConcurrencySafe: (args) => !args?.outputPath,
    async execute(args) {
      const dir = resolveMaybe(process.cwd(), args.evidenceDir)
      const controls = await loadControls(args)
      const { files, records } = await scanEvidenceDir(dir)
      const report = collectEvidence(records, controls)
      const gapReport = gaps(report, controls)
      const generatedAt = new Date().toISOString()
      const pack = {
        version: 1,
        generatedAt,
        evidenceDir: dir,
        sources: files,
        controls,
        ...report,
        gaps: gapReport,
      }
      const markdown = toMarkdown(pack)
      const outputPath = args?.outputPath ? resolveMaybe(process.cwd(), args.outputPath) : ''
      if (outputPath) await writeJson(outputPath, pack)
      const summary = gapOutput(gapReport)
      return {
        generatedAt,
        sha256: report.sha256,
        recordCount: report.recordCount,
        controlCount: report.controlCount,
        itemCount: report.items.length,
        files,
        gapCount: summary.gapCount,
        coveredControls: summary.coveredControls,
        gaps: summary.gaps,
        markdown,
        outputPath,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Collect compliance evidence: ${args.evidenceDir}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'evidence_gaps',
    description:
      'Read a previously generated evidence pack JSON and report which controls are missing or only partially covered. Uses the pack controls unless controlsPath is given.',
    parameters: {
      evidencePath: { type: 'string', required: true, description: 'Evidence pack JSON written by evidence_collect.' },
      controlsPath: { type: 'string', description: 'Optional control definitions JSON; overrides the pack controls.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          source: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          covered: { type: 'integer', required: true },
          incomplete: { type: 'integer', required: true },
          gaps: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                framework: { type: 'string', required: true },
                title: { type: 'string', required: true },
                status: { type: 'string', required: true, enum: ['missing', 'partial'] },
                coveredEvidence: { type: 'array', required: true, items: { type: 'string' } },
                missingEvidence: { type: 'array', required: true, items: { type: 'string' } },
              },
            },
          },
          markdown: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `evidence gaps: ${value.covered}/${value.total} controls covered, ${value.incomplete} incomplete`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const file = resolveMaybe(process.cwd(), args.evidencePath)
      const pack = await readJson(file, null)
      if (!pack || typeof pack !== 'object' || !Array.isArray(pack.items)) {
        throw new Error(`evidence pack not found or invalid: ${file}`)
      }
      const controls = args?.controlsPath
        ? await loadControls(args)
        : Array.isArray(pack.controls)
          ? normalizeControls(pack.controls)
          : defaultControls()
      const gapReport = gaps(pack, controls)
      const markdown = toMarkdown({ ...pack, controls, gaps: gapReport, controlCount: controls.length })
      return {
        source: file,
        total: gapReport.total,
        covered: gapReport.covered,
        incomplete: gapReport.incomplete,
        gaps: gapReport.gaps,
        markdown,
      }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Compliance evidence gaps: ${args.evidencePath}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
