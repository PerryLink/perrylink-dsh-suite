import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  openIncident,
  reportIncident,
  summarizeIncidents,
  updateIncident,
} from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-incident'
export const inject = ['tools']

const DEFAULT_STATE_PATH = '.dsh-incident/incidents.json'

function stateFile(args) {
  return resolveMaybe(process.cwd(), typeof args?.statePath === 'string' && args.statePath.trim()
    ? args.statePath.trim()
    : DEFAULT_STATE_PATH)
}

function incidentSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      id: { type: 'string', required: true },
      title: { type: 'string', required: true },
      severity: { type: 'string', required: true },
      status: { type: 'string', required: true },
      startedAt: { type: 'string', required: true },
      detectedAt: { type: 'string', required: true },
      resolvedAt: { type: 'string', required: true },
      timeline: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            ts: { type: 'string', required: true },
            text: { type: 'string', required: true },
          },
        },
      },
      rootCause: { type: 'string', required: true },
      actions: { type: 'array', required: true, items: { type: 'string' } },
    },
  }
}

const TIMELINE_PARAM = {
  type: 'array',
  items: {
    oneOf: [
      { type: 'string' },
      { type: 'object', additionalProperties: true },
    ],
  },
  description: 'Timeline entries as { ts?, text } objects or plain strings.',
}

async function writeText(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, text, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tmp, file)
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'incident_open',
    description:
      'Open one incident in the local incident file. Returns the stored incident plus open and total counts. Severity accepts critical/high/medium/low and sev1-sev4 aliases.',
    parameters: {
      title: { type: 'string', required: true, description: 'Short incident title.' },
      id: { type: 'string', description: 'Explicit incident id; generated as INC-N when omitted.' },
      severity: { type: 'string', description: 'critical, high, medium, or low (sev1-sev4 accepted); defaults to medium.' },
      status: { type: 'string', description: 'open, investigating, mitigated, or resolved; defaults to open.' },
      startedAt: { type: 'string', description: 'ISO-8601 start time; defaults to now.' },
      detectedAt: { type: 'string', description: 'ISO-8601 detection time; defaults to startedAt.' },
      rootCause: { type: 'string', description: 'Root cause, if already known.' },
      timeline: TIMELINE_PARAM,
      actions: { type: 'array', items: { type: 'string' }, description: 'Initial remediation actions.' },
      statePath: { type: 'string', description: 'Incident JSON path; defaults to .dsh-incident/incidents.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          incident: { ...incidentSchema(), required: true },
          total: { type: 'integer', required: true },
          open: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `opened ${value.incident.id} "${value.incident.title}" [${value.incident.severity}/${value.incident.status}] — ${value.open} open of ${value.total}`,
      }],
    },
    async execute(args) {
      const file = stateFile(args)
      const state = await readJson(file, { incidents: [] })
      const result = openIncident(state, args, { now: new Date().toISOString() })
      if (!result.ok) throw new Error(result.error)
      await writeJson(file, result.state)
      const summary = summarizeIncidents(result.state)
      return { incident: result.incident, total: summary.total, open: summary.open }
    },
    presentCall: (args) => ({ card: 'generic', title: `Open incident: ${args?.title ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'incident_update',
    description:
      'Update one incident by id: status, severity, root cause, timestamps, timeline entries, and actions. Timeline entries and actions are appended. Returns the updated incident and the changed field names.',
    parameters: {
      id: { type: 'string', required: true, description: 'Incident id to update.' },
      status: { type: 'string', description: 'New status: open, investigating, mitigated, or resolved.' },
      severity: { type: 'string', description: 'New severity: critical, high, medium, or low (sev1-sev4 accepted).' },
      title: { type: 'string', description: 'Replacement title.' },
      rootCause: { type: 'string', description: 'Replacement root cause.' },
      note: { type: 'string', description: 'Timeline note to append at the current time.' },
      timeline: TIMELINE_PARAM,
      actions: { type: 'array', items: { type: 'string' }, description: 'Actions to append.' },
      startedAt: { type: 'string', description: 'Replacement ISO-8601 start time.' },
      detectedAt: { type: 'string', description: 'Replacement ISO-8601 detection time.' },
      resolvedAt: { type: 'string', description: 'Explicit ISO-8601 resolution time; defaults to now when moving to resolved.' },
      statePath: { type: 'string', description: 'Incident JSON path; defaults to .dsh-incident/incidents.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          incident: { ...incidentSchema(), required: true },
          changed: { type: 'array', required: true, items: { type: 'string' } },
          total: { type: 'integer', required: true },
          open: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `${value.incident.id} updated (${value.changed.join(', ') || 'no field changes'}) — ${value.incident.status}/${value.incident.severity}`,
      }],
    },
    async execute(args) {
      const file = stateFile(args)
      const state = await readJson(file, { incidents: [] })
      const result = updateIncident(state, args, { now: new Date().toISOString() })
      if (!result.ok) throw new Error(result.error)
      await writeJson(file, result.state)
      const summary = summarizeIncidents(result.state)
      return {
        incident: result.incident,
        changed: result.changed,
        total: summary.total,
        open: summary.open,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: `Update incident: ${args?.id ?? ''}`, kind: 'other', rawInput: args }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'incident_report',
    description:
      'Render a Markdown incident report for one incident or for the whole incident file, including severity counts and MTTR. Optionally writes the Markdown to a file.',
    parameters: {
      id: { type: 'string', description: 'Incident id; omit for the whole-state report.' },
      outPath: { type: 'string', description: 'Optional Markdown output path; omitted means return-only.' },
      statePath: { type: 'string', description: 'Incident JSON path; defaults to .dsh-incident/incidents.json.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          markdown: { type: 'string', required: true },
          written: { type: 'boolean', required: true },
          path: { type: 'string', required: true },
          total: { type: 'integer', required: true },
          open: { type: 'integer', required: true },
          resolved: { type: 'integer', required: true },
          measured: { type: 'integer', required: true },
          mttrHours: { type: 'number', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `incident report: ${value.total} total, ${value.open} open, ${value.resolved} resolved, MTTR ${value.measured > 0 ? `${value.mttrHours} h` : 'n/a'}${value.written ? ` — wrote ${value.path}` : ''}`,
      }],
    },
    isConcurrencySafe: (args) => !(typeof args?.outPath === 'string' && args.outPath.trim()),
    async execute(args) {
      const file = stateFile(args)
      const state = await readJson(file, { incidents: [] })
      const markdown = reportIncident(state, { id: args?.id, now: new Date().toISOString() })
      const summary = summarizeIncidents(state)
      let written = false
      let outFile = ''
      if (typeof args?.outPath === 'string' && args.outPath.trim()) {
        outFile = resolveMaybe(process.cwd(), args.outPath.trim())
        await writeText(outFile, markdown)
        written = true
      }
      return {
        markdown,
        written,
        path: outFile,
        total: summary.total,
        open: summary.open,
        resolved: summary.resolved,
        measured: summary.measured,
        mttrHours: summary.mttrHours,
      }
    },
    presentCall: (args) => ({ card: 'generic', title: args?.id ? `Incident report: ${args.id}` : 'Incident report', kind: 'other', rawInput: args }),
  }))
}
