import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'

export const nowIso = () => new Date().toISOString()

export async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') return fallback
    throw error
  }
}

export async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  await fs.rename(tmp, file)
}

export async function appendJsonl(file, record) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.appendFile(file, `${JSON.stringify(record)}\n`, 'utf8')
}

export async function readJsonl(file) {
  try {
    const text = await fs.readFile(file, 'utf8')
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line)
        } catch {
          return { malformed: true, raw: line }
        }
      })
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
}

export function sha256(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex')
}

export function estimateTokens(text) {
  return Math.ceil(String(text ?? '').length / 4)
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function resolveMaybe(base, target) {
  return path.isAbsolute(target) ? target : path.resolve(base, target)
}

export function toPosix(value) {
  return String(value).split(path.sep).join('/')
}
