import fs from 'node:fs'
import path from 'node:path'

const repo = 'PerryLink/perrylink-dsh-suite'
const repoUrl = `git+https://github.com/${repo}.git`
const webUrl = `https://github.com/${repo}`
const write = process.argv.includes('--write')
const enginesArgIdx = process.argv.indexOf('--engines-dsh')
const targetEnginesDsh = enginesArgIdx >= 0 ? process.argv[enginesArgIdx + 1] : null
if (enginesArgIdx >= 0 && !targetEnginesDsh) {
  console.error('error: --engines-dsh requires a SemVer range value (e.g. ">=0.3.0-rc.4 <0.5.0-0")')
  process.exit(1)
}
const packagesDir = path.resolve(process.cwd(), 'packages')

const dirs = fs.readdirSync(packagesDir)
  .filter((dir) => fs.existsSync(path.join(packagesDir, dir, 'package.json')))
  .sort()

const changed = []
for (const dir of dirs) {
  const file = path.join(packagesDir, dir, 'package.json')
  const before = fs.readFileSync(file, 'utf8')
  const pkg = JSON.parse(before)
  pkg.repository = {
    type: 'git',
    url: repoUrl,
    directory: `packages/${dir}`,
  }
  pkg.homepage = `${webUrl}/tree/main/packages/${dir}#readme`
  pkg.bugs = { url: `${webUrl}/issues` }
  pkg.author = 'PerryLink'
  if (targetEnginesDsh) {
    pkg.engines = { ...(pkg.engines && typeof pkg.engines === 'object' ? pkg.engines : {}), dsh: targetEnginesDsh }
  }
  const after = `${JSON.stringify(pkg, null, 2)}\n`
  const beforeNormalized = before.replace(/\r\n/g, '\n')
  if (after !== beforeNormalized) {
    changed.push(dir)
    if (write) fs.writeFileSync(file, after)
  }
}

if (write) {
  console.log(`metadata: wrote ${changed.length} of ${dirs.length} package.json files`)
} else if (changed.length > 0) {
  console.error(`metadata: ${changed.length} package.json files are out of date:`)
  for (const dir of changed) console.error(`- packages/${dir}/package.json`)
  console.error('run: node scripts/sync-metadata.mjs --write')
  process.exit(1)
} else {
  console.log(`metadata: ${dirs.length} package.json files are up to date`)
}
