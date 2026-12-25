import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const packagesDir = path.join(root, 'packages')
const errors = []
const toolNames = new Map()
let count = 0
// `@perrylink/dsh-contracts` is a zero-runtime contract package, not a DSH plugin.
const nonPluginPackages = new Set(['@perrylink/dsh-contracts'])

const entries = await fs.readdir(packagesDir, { withFileTypes: true })
for (const entry of entries.filter((item) => item.isDirectory())) {
  const dir = path.join(packagesDir, entry.name)
  const pkgPath = path.join(dir, 'package.json')
  let pkg
  try {
    pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'))
  } catch (error) {
    errors.push(`${entry.name}: package.json missing or invalid (${error.message})`)
    continue
  }
  count += 1
  if (nonPluginPackages.has(pkg.name)) continue

  const requiredFiles = [
    'index.js',
    'cordis.patch.yml',
    'lib/logic.js',
    'test/logic.test.js',
    'locale/en.json',
    'locale/zh.json',
    'icon.svg',
    'README.md',
    'docs/DETAIL.md',
    'LICENSE',
  ]
  for (const file of requiredFiles) {
    try {
      await fs.access(path.join(dir, file))
    } catch {
      errors.push(`${pkg.name ?? entry.name}: missing ${file}`)
    }
  }

  if (pkg.dsh?.manifestVersion !== 1) errors.push(`${pkg.name}: dsh.manifestVersion must be 1`)
  if (!pkg.dsh?.bundle?.patch) errors.push(`${pkg.name}: dsh.bundle.patch missing`)
  if (!pkg.engines?.dsh) errors.push(`${pkg.name}: engines.dsh missing`)
  if (!pkg.engines?.node) errors.push(`${pkg.name}: engines.node missing`)
  if (!Array.isArray(pkg.files) || !pkg.files.includes('cordis.patch.yml')) {
    errors.push(`${pkg.name}: files must include cordis.patch.yml`)
  }

  try {
    const patch = await fs.readFile(path.join(dir, 'cordis.patch.yml'), 'utf8')
    const names = [`name: ${pkg.name}`, `name: '${pkg.name}'`, `name: \"${pkg.name}\"`]
    if (!names.some((value) => patch.includes(value))) errors.push(`${pkg.name}: cordis.patch.yml does not name the package`)
  } catch {
    // already reported as missing
  }

  try {
    const index = await fs.readFile(path.join(dir, 'index.js'), 'utf8')
    for (const match of index.matchAll(/name:\s*'([a-z][a-z0-9_]+)'/g)) {
      const tool = match[1]
      if (toolNames.has(tool)) errors.push(`${pkg.name}: tool ${tool} also used by ${toolNames.get(tool)}`)
      else toolNames.set(tool, pkg.name)
    }
  } catch {
    // already reported as missing
  }

  try {
    const locale = JSON.parse(await fs.readFile(path.join(dir, 'locale/en.json'), 'utf8'))
    if (!locale.meta?.title || !locale.meta?.description) errors.push(`${pkg.name}: locale/en.json meta incomplete`)
  } catch {
    // already reported as missing
  }
}

if (errors.length) {
  console.error(`suite check failed: ${errors.length} issue(s) across ${count} packages`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}
console.log(`suite check ok: ${count} packages, ${toolNames.size} tools`)
