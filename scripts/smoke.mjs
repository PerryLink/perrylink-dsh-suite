import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const packagesDir = path.join(root, 'packages')
const dshTools = process.env.DSH_TOOLS_ENTRY
if (!dshTools) {
  console.log('smoke skipped: set DSH_TOOLS_ENTRY to the installed @deepseek-ai/dsh-tools entry')
  process.exit(0)
}
const errors = []
let tools = 0
let packages = 0

const entries = await fs.readdir(packagesDir, { withFileTypes: true })
for (const entry of entries.filter((item) => item.isDirectory())) {
  const dir = path.join(packagesDir, entry.name)
  const indexFile = path.join(dir, 'index.js')
  let source
  try {
    source = await fs.readFile(indexFile, 'utf8')
  } catch {
    continue
  }
  packages += 1
  if (!source.includes("from '@deepseek-ai/dsh-tools'")) {
    errors.push(`${entry.name}: index.js does not import defineTool from @deepseek-ai/dsh-tools`)
    continue
  }
  const temp = path.join(dir, `.smoke-${process.pid}-${Date.now()}.mjs`)
  await fs.writeFile(temp, source.replaceAll("'@deepseek-ai/dsh-tools'", JSON.stringify(dshTools)), 'utf8')
  try {
    const mod = await import(`${pathToFileURL(temp).href}?t=${Date.now()}`)
    if (typeof mod.apply !== 'function') {
      errors.push(`${entry.name}: missing apply()`)
      continue
    }
    const registered = []
    const controller = new AbortController()
    const ctx = {
      name: entry.name,
      fiber: { signal: controller.signal },
      effect(fn) {
        const dispose = fn()
        return typeof dispose === 'function' ? dispose : () => {}
      },
      tools: {
        register(definition) {
          registered.push(definition)
          return () => {}
        },
        get() { return undefined },
        getAll() { return [] },
      },
    }
    await mod.apply(ctx)
    if (registered.length === 0) errors.push(`${entry.name}: registered no tools`)
    for (const tool of registered) {
      tools += 1
      for (const field of ['name', 'description', 'parameters', 'output', 'execute']) {
        if (!tool[field]) errors.push(`${entry.name}/${tool.name ?? '?'}: missing ${field}`)
      }
      if (typeof tool.execute !== 'function') errors.push(`${entry.name}/${tool.name}: execute is not a function`)
      if (typeof tool.isConcurrencySafe !== 'function') errors.push(`${entry.name}/${tool.name}: isConcurrencySafe missing`)
      if (!tool.output?.schema) errors.push(`${entry.name}/${tool.name}: output.schema missing`)
      if (typeof tool.output?.render !== 'function') errors.push(`${entry.name}/${tool.name}: output.render missing`)
      if (!String(tool.name).match(/^[a-z][a-z0-9_]+$/)) errors.push(`${entry.name}: invalid tool name ${tool.name}`)
    }
  } catch (error) {
    errors.push(`${entry.name}: apply failed: ${error.message}`)
  } finally {
    await fs.unlink(temp).catch(() => {})
  }
}

if (errors.length) {
  console.error(`smoke failed: ${errors.length} issue(s)`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}
console.log(`smoke ok: ${packages} packages, ${tools} tools registered with real defineTool`)
