import fs from 'node:fs'
import path from 'node:path'

const errors = []
const indexPath = path.resolve('index.json')
if (!fs.existsSync(indexPath)) {
  console.error('index: index.json is missing; run npm run index')
  process.exit(1)
}
const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'))
if (index.format !== 1) errors.push('format must be 1')
if (!Array.isArray(index.plugins)) errors.push('plugins must be an array')

// The index lists DSH plugins only; internal contract packages are not plugins.
const nonPluginDirs = new Set(['perrylink-dsh-contracts'])
const dirs = fs.readdirSync('packages')
  .filter((dir) => !nonPluginDirs.has(dir))
  .filter((dir) => fs.existsSync(path.join('packages', dir, 'package.json')))
const expected = new Set(dirs)
const names = new Set()

for (const plugin of index.plugins ?? []) {
  if (names.has(plugin.name)) errors.push(`duplicate plugin ${plugin.name}`)
  names.add(plugin.name)
  const version = plugin.versions?.[0]
  const source = version?.source
  if (!version || !source) {
    errors.push(`${plugin.name}: missing version/source`)
    continue
  }
  if (source.type !== 'git') errors.push(`${plugin.name}: expected git source`)
  if (!/^[0-9a-f]{40}$/.test(source.commit ?? '')) errors.push(`${plugin.name}: bad commit`)
  const dir = String(source.path ?? '').replace(/^packages\//, '')
  if (!expected.has(dir)) {
    errors.push(`${plugin.name}: source path not a package: ${source.path}`)
    continue
  }
  const pkg = JSON.parse(fs.readFileSync(path.join('packages', dir, 'package.json'), 'utf8'))
  if (pkg.name !== plugin.name) errors.push(`${plugin.name}: package name mismatch (${pkg.name})`)
  if (pkg.version !== version.version) errors.push(`${plugin.name}: version mismatch (${pkg.version} vs ${version.version})`)
  if (plugin.repository?.directory !== `packages/${dir}`) errors.push(`${plugin.name}: repository.directory mismatch`)
  if (!String(plugin.homepage ?? '').includes(`/packages/${dir}`)) errors.push(`${plugin.name}: homepage not deep-linked`)
  expected.delete(dir)
}

for (const dir of expected) errors.push(`package missing from index: packages/${dir}`)
if ((index.plugins ?? []).length !== dirs.length) errors.push(`plugin count ${(index.plugins ?? []).length} != package count ${dirs.length}`)

if (errors.length) {
  console.error(`index check failed: ${errors.length} issue(s)`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}
console.log(`index check ok: ${index.plugins.length} plugins, ${names.size} unique names`)
