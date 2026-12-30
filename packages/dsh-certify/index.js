import fs from 'node:fs/promises'
import path from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { certify } from './lib/logic.js'
import { resolveMaybe, registerSuiteTool } from './lib/util.js'

export const name = 'dsh-certify'
export const inject = ['tools']

const README_PATTERN = /^readme(?:\.(?:md|markdown|txt|rst))?$/i
const LICENSE_PATTERN = /^(?:license|licence|copying)(?:\.(?:md|txt))?$/i
const TEST_PATTERN = /(?:^|\.)(?:test|spec)\.[cm]?[jt]s$/i
const ICON_NAMES = new Set(['icon.svg', 'icon.png', 'icon.webp', 'icon.jpg', 'icon.jpeg'])
const PATCH_NAMES = new Set(['cordis.patch.yml', 'cordis.patch.yaml'])
const TEST_DIRS = new Set(['test', 'tests', 'spec', 'specs'])
const LOCALE_DIRS = ['locale', 'locales']

async function readPackageJson(dir) {
  try {
    const text = await fs.readFile(path.join(dir, 'package.json'), 'utf8')
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  } catch {
    return null
  }
}

async function hasLocaleFiles(dir) {
  for (const name of LOCALE_DIRS) {
    try {
      const entries = await fs.readdir(path.join(dir, name))
      if (entries.some((entry) => entry.toLowerCase().endsWith('.json'))) return true
    } catch {
      // directory missing; try the next spelling
    }
  }
  return false
}

async function detectFiles(dir, entries) {
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name)
  const directories = new Set(
    entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name.toLowerCase()),
  )
  return {
    packageJson: await readPackageJson(dir),
    hasReadme: files.some((file) => README_PATTERN.test(file)),
    hasLicense: files.some((file) => LICENSE_PATTERN.test(file)),
    hasTests:
      [...directories].some((name) => TEST_DIRS.has(name)) ||
      files.some((file) => TEST_PATTERN.test(file)),
    hasIcon: files.some((file) => ICON_NAMES.has(file.toLowerCase())),
    hasLocale: await hasLocaleFiles(dir),
    hasPatch: files.some((file) => PATCH_NAMES.has(file.toLowerCase())),
  }
}

export function apply(ctx) {
  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return
  registerSuiteTool(ctx, defineTool({
    name: 'certify_plugin',
    description:
      'Score a plugin directory for packaging completeness. Checks package.json, README, LICENSE, tests, icon, locale resources, and cordis.patch.yml; returns a 0-100 score, grade, per-check detail…',
    parameters: {
      pluginDir: {
        type: 'string',
        required: true,
        description: 'Plugin package directory to inspect.',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          pluginDir: { type: 'string', required: true },
          score: { type: 'integer', required: true },
          grade: { type: 'string', required: true, enum: ['A', 'B', 'C', 'D', 'F'] },
          checks: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                label: { type: 'string', required: true },
                pass: { type: 'boolean', required: true },
                weight: { type: 'integer', required: true },
                detail: { type: 'string', required: true },
              },
            },
          },
          findings: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string', required: true },
                severity: { type: 'string', required: true, enum: ['error', 'warn'] },
                message: { type: 'string', required: true },
              },
            },
          },
          files: {
            type: 'object',
            required: true,
            additionalProperties: false,
            properties: {
              packageJson: { type: 'boolean', required: true },
              hasReadme: { type: 'boolean', required: true },
              hasLicense: { type: 'boolean', required: true },
              hasTests: { type: 'boolean', required: true },
              hasIcon: { type: 'boolean', required: true },
              hasLocale: { type: 'boolean', required: true },
              hasPatch: { type: 'boolean', required: true },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `certify ${value.pluginDir}: ${value.score}/100 (${value.grade}) — ${value.findings.length} finding(s)`,
      }],
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const requested = String(args?.pluginDir ?? '').trim()
      if (!requested) throw new Error('pluginDir is required')
      const pluginDir = resolveMaybe(process.cwd(), requested)
      let entries
      try {
        entries = await fs.readdir(pluginDir, { withFileTypes: true })
      } catch {
        throw new Error(`plugin directory not found: ${pluginDir}`)
      }

      const detected = await detectFiles(pluginDir, entries)
      const files = {
        packageJson: detected.packageJson !== null,
        hasReadme: detected.hasReadme,
        hasLicense: detected.hasLicense,
        hasTests: detected.hasTests,
        hasIcon: detected.hasIcon,
        hasLocale: detected.hasLocale,
        hasPatch: detected.hasPatch,
      }
      const result = certify({ ...detected })
      return { pluginDir, ...result, files }
    },
    presentCall: (args) => ({
      card: 'generic',
      title: `Certify plugin: ${args?.pluginDir ?? ''}`,
      kind: 'other',
      rawInput: args,
    }),
  }))
}
