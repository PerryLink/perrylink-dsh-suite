import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const packagesDir = path.join(root, 'packages')
const nonPluginDirs = new Set(['perrylink-dsh-contracts'])

const entries = await fs.readdir(packagesDir, { withFileTypes: true })
let upgraded = 0
let skipped = 0

for (const entry of entries) {
  if (!entry.isDirectory() || nonPluginDirs.has(entry.name)) continue
  const indexFile = path.join(packagesDir, entry.name, 'index.js')
  let source
  try {
    source = await fs.readFile(indexFile, 'utf8')
  } catch {
    skipped += 1
    continue
  }

  let next = source

  // 1. Ensure `registerSuiteTool` is imported from './lib/util.js'
  if (!next.includes('registerSuiteTool')) {
    const utilImportRe = /^import\s*\{([^}]+)\}\s*from\s*'\.\/lib\/util\.js'/m
    if (utilImportRe.test(next)) {
      next = next.replace(utilImportRe, (_match, names) => {
        const list = names.split(',').map((s) => s.trim()).filter(Boolean)
        if (!list.includes('registerSuiteTool')) list.push('registerSuiteTool')
        return `import { ${list.join(', ')} } from './lib/util.js'`
      })
    } else {
      const defineToolRe = /^(import\s*\{[^}]*defineTool[^}]*\}\s*from\s*'@deepseek-ai\/dsh-tools'\r?\n)/m
      if (defineToolRe.test(next)) {
        next = next.replace(defineToolRe, `$1import { registerSuiteTool } from './lib/util.js'\n`)
      } else {
        next = `import { registerSuiteTool } from './lib/util.js'\n${next}`
      }
    }
  }

  // 2. Add Cordis 4.x Fiber disposal + abort guard at the start of apply(ctx)
  if (!next.includes('ctx?.fiber?.isDisposed')) {
    next = next.replace(
      /(export\s+(?:async\s+)?function\s+apply\s*\(\s*ctx[^)]*\)\s*\{\r?\n)/,
      `$1  if (ctx?.fiber?.isDisposed || ctx?.fiber?.signal?.aborted) return\n`,
    )
  }

  // 3. Route tool registration through `registerSuiteTool` (named ctx.effect + AbortSignal.any + isConcurrencySafe)
  next = next.replaceAll('ctx.tools.register(defineTool({', 'registerSuiteTool(ctx, defineTool({')

  if (next !== source) {
    await fs.writeFile(indexFile, next, 'utf8')
    upgraded += 1
  } else {
    skipped += 1
  }
}

console.log(`suite 0.4.0-rc.1 upgrade: updated ${upgraded} package index.js files (${skipped} unchanged/skipped)`)
