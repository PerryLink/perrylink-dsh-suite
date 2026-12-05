import fs from 'node:fs'
import path from 'node:path'

const packagesDir = path.resolve(process.cwd(), 'packages')
const entries = fs.readdirSync(packagesDir)
  .filter((dir) => fs.existsSync(path.join(packagesDir, dir, 'package.json')))
  .map((dir) => {
    const pkg = JSON.parse(fs.readFileSync(path.join(packagesDir, dir, 'package.json'), 'utf8'))
    return { dir, name: pkg.name, version: pkg.version }
  })

const tag = process.env.GITHUB_REF_NAME ?? ''
const input = (process.env.INPUT_PACKAGE ?? '').trim()
let selected = []

function fail(message) {
  console.error(`release-plan: ${message}`)
  process.exit(1)
}

if (input) {
  const matches = entries.filter((entry) => entry.name === input || entry.dir === input)
  if (matches.length !== 1) fail(`input package not found or ambiguous: ${input}`)
  selected = matches
} else if (tag.startsWith('v')) {
  const version = tag.slice(1)
  selected = entries.filter((entry) => entry.version === version)
  if (selected.length !== entries.length) {
    fail(`tag ${tag} requires all ${entries.length} packages at ${version}; matched ${selected.length}`)
  }
} else if (tag.includes('@')) {
  const at = tag.lastIndexOf('@')
  const name = tag.slice(0, at)
  const version = tag.slice(at + 1)
  const matches = entries.filter((entry) => entry.name === name)
  if (matches.length !== 1) fail(`tag package not found: ${name}`)
  if (matches[0].version !== version) {
    fail(`${name} is ${matches[0].version}, tag says ${version}`)
  }
  selected = matches
} else {
  fail('run from a vX.Y.Z tag, a <package>@X.Y.Z tag, or workflow_dispatch with a package')
}

if (selected.length === 0) fail('no packages selected')
const matrix = selected.map(({ dir, name, version }) => ({ dir, name, version }))
const payload = `matrix=${JSON.stringify(matrix)}`
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${payload}\n`)
} else {
  console.log(JSON.stringify(matrix))
}
console.log(`release-plan: ${matrix.length} package(s): ${matrix.map((item) => item.name).join(', ')}`)
