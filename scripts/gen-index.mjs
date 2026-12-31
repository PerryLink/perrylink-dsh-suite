import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const repo = 'PerryLink/perrylink-dsh-suite'
const web = `https://github.com/${repo}`
const git = `https://github.com/${repo}`
const packagesDir = path.resolve(process.cwd(), 'packages')
const nonPluginDirs = new Set(['perrylink-dsh-contracts'])
const flagships = [
  'dsh-egress',
  'dsh-check-engine',
  'dsh-mcp-gateway',
  'dsh-run-trace',
  'dsh-data-contract',
]

function commitSha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    throw new Error('cannot determine commit: set GITHUB_SHA or run inside a git checkout')
  }
}

const commit = commitSha()
const now = Math.floor(Date.now() / 1000)
const dirs = fs.readdirSync(packagesDir)
  .filter((dir) => !nonPluginDirs.has(dir))
  .filter((dir) => fs.existsSync(path.join(packagesDir, dir, 'package.json')))
const ordered = [
  ...flagships.filter((dir) => dirs.includes(dir)),
  ...dirs.filter((dir) => !flagships.includes(dir)).sort(),
]

const plugins = []
for (const dir of ordered) {
  const pkg = JSON.parse(fs.readFileSync(path.join(packagesDir, dir, 'package.json'), 'utf8'))
  const locale = JSON.parse(fs.readFileSync(path.join(packagesDir, dir, 'locale', 'en.json'), 'utf8'))
  const icon = fs.readFileSync(path.join(packagesDir, dir, 'icon.svg'))
  const source = {
    type: 'git',
    url: git,
    commit,
    path: `packages/${dir}`,
  }
  const version = { version: pkg.version, publishTimestamp: now, source }
  if (pkg.engines?.dsh) version.engines = { dsh: pkg.engines.dsh }
  plugins.push({
    name: pkg.name,
    title: locale.meta?.title ?? pkg.name,
    description: locale.meta?.description ?? pkg.description,
    icon: `data:image/svg+xml;base64,${icon.toString('base64')}`,
    author: pkg.author ?? 'PerryLink',
    homepage: pkg.homepage,
    repository: { url: web, directory: `packages/${dir}` },
    metadata: { keywords: pkg.keywords ?? [] },
    versions: [version],
  })
}

const index = {
  format: 1,
  title: { en: 'PerryLink DSH Suite', zh: 'PerryLink DSH 插件套件' },
  description: {
    en: '59 Host-only plugins for DeepSeek Harness. Independent community project, not affiliated with DeepSeek.',
    zh: '59 个 DeepSeek Harness Host-only 插件。独立社区项目，与 DeepSeek 无关。',
  },
  plugins,
}

const names = new Set()
for (const plugin of plugins) {
  if (names.has(plugin.name)) throw new Error(`duplicate plugin name: ${plugin.name}`)
  names.add(plugin.name)
  const source = plugin.versions[0].source
  if (!fs.existsSync(path.join(process.cwd(), source.path, 'package.json'))) {
    throw new Error(`source path missing for ${plugin.name}: ${source.path}`)
  }
  if (!/^[0-9a-f]{40}$/.test(source.commit)) throw new Error(`bad commit for ${plugin.name}`)
}

fs.writeFileSync('index.json', `${JSON.stringify(index, null, 2)}\n`)
fs.mkdirSync('index', { recursive: true })
fs.writeFileSync(
  'index/plugins.txt',
  `# One Git repository URL; the DSH generator expands its bundle packages.\nhttps://github.com/${repo}\n`,
)
console.log(`index: ${plugins.length} plugins at commit ${commit.slice(0, 8)}`)
