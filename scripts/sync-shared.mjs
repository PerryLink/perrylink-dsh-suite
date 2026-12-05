import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const shared = path.join(root, '_shared')
const packagesDir = path.join(root, 'packages')

const util = await fs.readFile(path.join(shared, 'util.js'), 'utf8')
const license = await fs.readFile(path.join(shared, 'LICENSE'), 'utf8')

const entries = await fs.readdir(packagesDir, { withFileTypes: true })
for (const entry of entries) {
  if (!entry.isDirectory()) continue
  const dir = path.join(packagesDir, entry.name)
  await fs.mkdir(path.join(dir, 'lib'), { recursive: true })
  await fs.writeFile(path.join(dir, 'lib', 'util.js'), util, 'utf8')
  await fs.writeFile(path.join(dir, 'LICENSE'), license, 'utf8')
  console.log(`synced ${entry.name}/lib/util.js and LICENSE`)
}
