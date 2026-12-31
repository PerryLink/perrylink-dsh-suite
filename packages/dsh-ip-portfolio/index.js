import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { addAsset, checkPortfolio, normalizePortfolio, reportPortfolio } from './lib/logic.js'
import { readJson, resolveMaybe, writeJson, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-ip-portfolio'
export const inject = ['tools']

const DEFAULT_PORTFOLIO_PATH = '.dsh-ip/portfolio.json'
const ASSET_TYPES = ['patent', 'trademark', 'copyright']
const ASSET_STATUSES = ['draft', 'pending', 'active', 'expired', 'abandoned', 'renewed']

function portfolioFile(args) {
  return resolveMaybe(process.cwd(), args?.portfolioPath ?? DEFAULT_PORTFOLIO_PATH)
}

async function loadPortfolio(args) {
  return readJson(portfolioFile(args), { assets: [] })
}

function asOfIso(args) {
  const raw = typeof args?.asOf === 'string' ? args.asOf.trim() : ''
  if (!raw) return undefined
  const parsed = Date.parse(raw)
  if (!Number.isFinite(parsed)) throw new Error(`invalid asOf date: ${raw}`)
  return new Date(parsed).toISOString()
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'ip_add',
    description:
      'Add one asset to a local IP portfolio JSON file. The asset type must be patent, trademark, or copyright; the id is generated when omitted and suffixed when duplicated. Returns the stored asset…',
    parameters: {
      portfolioPath: {
        type: 'string',
        description: 'Portfolio JSON path; defaults to .dsh-ip/portfolio.json.',
      },
      id: { type: 'string', description: 'Asset id; defaults to a content-derived id.' },
      type: { type: 'string', enum: ASSET_TYPES, required: true, description: 'patent, trademark, or copyright.' },
      title: { type: 'string', required: true, description: 'Asset title.' },
      owner: { type: 'string', description: 'Owner or assignee.' },
      jurisdiction: { type: 'string', description: 'Jurisdiction, e.g. CN, US, or EPO.' },
      filedAt: { type: 'string', description: 'Filing date (ISO 8601).' },
      grantedAt: { type: 'string', description: 'Grant date (ISO 8601).' },
      renewalAt: { type: 'string', description: 'Next renewal or expiry date (ISO 8601).' },
      status: { type: 'string', enum: ASSET_STATUSES, description: 'Status; defaults to active.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          asset: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              id: { type: 'string', required: true },
              type: { type: 'string', required: true, enum: ASSET_TYPES },
              title: { type: 'string', required: true },
              owner: { type: 'string' },
              jurisdiction: { type: 'string' },
              filedAt: { type: 'string' },
              grantedAt: { type: 'string' },
              renewalAt: { type: 'string' },
              status: { type: 'string', required: true, enum: ASSET_STATUSES },
            },
          },
          total: { type: 'integer', required: true },
          path: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `ip_add: ${value.asset.type} "${value.asset.title}" (${value.asset.id}); ${value.total} asset(s) in ${value.path}`,
      }],
    },
    async execute(args) {
      const file = portfolioFile(args)
      const portfolio = await loadPortfolio(args)
      const before = normalizePortfolio(portfolio).assets.length
      const assets = addAsset(portfolio, {
        id: args?.id,
        type: args?.type,
        title: args?.title,
        owner: args?.owner,
        jurisdiction: args?.jurisdiction,
        filedAt: args?.filedAt,
        grantedAt: args?.grantedAt,
        renewalAt: args?.renewalAt,
        status: args?.status,
      })
      if (assets.length === before) {
        throw new Error('ip_add rejected the asset: check type, title, and status')
      }
      await writeJson(file, { assets })
      return { asset: assets[assets.length - 1], total: assets.length, path: file }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Add IP asset: ${args?.title ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'ip_check',
    description:
      'Check an IP portfolio for missing fields, invalid dates, date-order problems, expired assets, assets inside the renewal window, and missing renewal dates. Returns severity counts and a sorted…',
    parameters: {
      portfolioPath: {
        type: 'string',
        description: 'Portfolio JSON path; defaults to .dsh-ip/portfolio.json.',
      },
      asOf: { type: 'string', description: 'ISO date used as today; defaults to now.' },
      windowDays: { type: 'integer', description: 'Renewal warning window in days; defaults to 90.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          asOf: { type: 'string', required: true },
          windowDays: { type: 'integer', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              assets: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
              missingFields: { type: 'integer', required: true },
              expired: { type: 'integer', required: true },
              renewalDue: { type: 'integer', required: true },
            },
          },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                assetId: { type: 'string', required: true },
                kind: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
                message: { type: 'string', required: true },
                field: { type: 'string' },
                value: { type: 'string' },
                filedAt: { type: 'string' },
                grantedAt: { type: 'string' },
                renewalAt: { type: 'string' },
                daysLeft: { type: 'integer' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `ip_check: ${value.summary.assets} asset(s), ${value.summary.findings} finding(s) — ${value.summary.expired} expired, ${value.summary.renewalDue} renewal-due`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const portfolio = await loadPortfolio(args)
      return checkPortfolio(portfolio, {
        asOf: asOfIso(args),
        windowDays: args?.windowDays,
      })
    },
    presentCall: () => ({ card: 'generic', title: 'Check IP portfolio', kind: 'other' }),
  }))

  registerSuiteTool(ctx, defineTool({
    name: 'ip_report',
    description:
      'Render the IP portfolio as a Markdown or CSV report with status counts and findings. Optionally write the report to a file and return its path and size.',
    parameters: {
      portfolioPath: {
        type: 'string',
        description: 'Portfolio JSON path; defaults to .dsh-ip/portfolio.json.',
      },
      format: { type: 'string', enum: ['markdown', 'csv'], description: 'markdown (default) or csv.' },
      asOf: { type: 'string', description: 'ISO date used as today; defaults to now.' },
      windowDays: { type: 'integer', description: 'Renewal warning window in days; defaults to 90.' },
      outPath: { type: 'string', description: 'Optional report output path; when omitted only the content is returned.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          format: { type: 'string', required: true },
          rows: { type: 'integer', required: true },
          content: { type: 'string', required: true },
          summary: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              assets: { type: 'integer', required: true },
              findings: { type: 'integer', required: true },
              critical: { type: 'integer', required: true },
              high: { type: 'integer', required: true },
              medium: { type: 'integer', required: true },
              low: { type: 'integer', required: true },
              info: { type: 'integer', required: true },
              missingFields: { type: 'integer', required: true },
              expired: { type: 'integer', required: true },
              renewalDue: { type: 'integer', required: true },
            },
          },
          outPath: { type: 'string', description: 'Present when outPath was supplied.' },
          bytes: { type: 'integer', description: 'Present when outPath was supplied.' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: value.outPath
          ? `ip_report: ${value.format}, ${value.rows} row(s), ${value.bytes} bytes → ${value.outPath}`
          : `ip_report: ${value.format}, ${value.rows} row(s)`,
      }],
    },
    isConcurrencySafe: (args) => !(typeof args?.outPath === 'string' && args.outPath.trim()),
    async execute(args) {
      const portfolio = await loadPortfolio(args)
      const report = reportPortfolio(portfolio, {
        format: args?.format,
        asOf: asOfIso(args),
        windowDays: args?.windowDays,
      })
      const result = {
        format: report.format,
        rows: report.rows,
        content: report.content,
        summary: report.summary,
      }
      if (typeof args?.outPath === 'string' && args.outPath.trim()) {
        const outFile = resolveMaybe(process.cwd(), args.outPath.trim())
        await fs.mkdir(path.dirname(outFile), { recursive: true })
        await fs.writeFile(outFile, report.content, 'utf8')
        result.outPath = outFile
        result.bytes = Buffer.byteLength(report.content, 'utf8')
      }
      return result
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `IP report: ${args?.format ?? 'markdown'}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
