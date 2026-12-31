import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'

export const nowIso = () => new Date().toISOString()

export async function readJson(file, fallback, signal) {
  try {
    return JSON.parse(await fs.readFile(file, { encoding: 'utf8', ...(signal ? { signal } : {}) }))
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

export async function readJsonl(file, signal) {
  try {
    const text = await fs.readFile(file, { encoding: 'utf8', ...(signal ? { signal } : {}) })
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

/**
 * Run `fn` with a scoped AbortSignal fused from `fiberSignal` and `execSignal`,
 * cleaning up all event listeners in `finally` to prevent Node 24/26 listener leaks
 * on long-lived Cordis `fiber.signal` instances.
 * @template T
 * @param {AbortSignal | undefined} fiberSignal
 * @param {AbortSignal | undefined} execSignal
 * @param {(signal: AbortSignal | undefined) => Promise<T> | T} fn
 * @returns {Promise<T>}
 */
export async function withScopedAbort(fiberSignal, execSignal, fn) {
  const signals = [fiberSignal, execSignal].filter(Boolean)
  if (signals.length === 0) return await fn(undefined)
  if (signals.length === 1) return await fn(signals[0])
  const controller = new AbortController()
  const listeners = []
  for (const sig of signals) {
    if (sig.aborted) {
      controller.abort(sig.reason)
      break
    }
    const onAbort = () => controller.abort(sig.reason)
    sig.addEventListener('abort', onAbort, { once: true })
    listeners.push([sig, onAbort])
  }
  try {
    return await fn(controller.signal)
  } finally {
    for (const [sig, onAbort] of listeners) {
      sig.removeEventListener('abort', onAbort)
    }
  }
}

/**
 * Fuse Cordis 4.x Fiber abort signal with a per-invocation tool execution signal
 * using a bounded AbortController (avoids static multi-signal combinator listener retention).
 * Prefer `withScopedAbort` for high-frequency calls on long-lived `fiber.signal`.
 * @param {AbortSignal | undefined} fiberSignal
 * @param {AbortSignal | undefined} execSignal
 * @returns {AbortSignal | undefined}
 */
export function mergeSignals(fiberSignal, execSignal) {
  const signals = [fiberSignal, execSignal].filter(Boolean)
  if (signals.length === 0) return undefined
  if (signals.length === 1) return signals[0]
  const controller = new AbortController()
  const listeners = []
  const cleanup = () => {
    for (const [sig, fn] of listeners) {
      sig.removeEventListener('abort', fn)
    }
    listeners.length = 0
  }
  for (const sig of signals) {
    if (sig.aborted) {
      controller.abort(sig.reason)
      cleanup()
      return controller.signal
    }
    const onAbort = () => {
      controller.abort(sig.reason)
      cleanup()
    }
    sig.addEventListener('abort', onAbort, { once: true })
    listeners.push([sig, onAbort])
  }
  return controller.signal
}

const MUTATING_TOOL_SUFFIX = /_(?:add|append|apply|approve|bind|collect|create|decide|enqueue|index|merge|open|pack|record|run|update)$/

/**
 * Heuristic read-only classifier for Cordis 4.x / DSH 0.4.0-rc.1 `isConcurrencySafe`.
 * @param {string} toolName
 * @returns {boolean}
 */
export function isReadOnlyToolName(toolName) {
  return typeof toolName === 'string' && toolName.length > 0 && !MUTATING_TOOL_SUFFIX.test(toolName)
}

/**
 * Register a DSH tool with Cordis 4.x Fiber lifecycle guards, named `ctx.effect`
 * disposer, scoped AbortController signal fusion, and `isConcurrencySafe` metadata.
 * Falls back cleanly when invoked under minimal test harnesses without `ctx.effect`.
 *
 * @param {object} ctx
 * @param {object} tool
 * @param {string} [pluginName]
 */
export function registerSuiteTool(ctx, tool, pluginName) {
  const fiber = ctx?.fiber
  const fiberSignal = fiber?.signal
  if (fiber?.isDisposed === true || fiber?.isLive === false || fiberSignal?.aborted) return () => {}
  const baseExecute = tool.execute
  const wrapped = {
    ...tool,
    deferLoading: typeof tool.deferLoading === 'boolean' ? tool.deferLoading : true,
    isConcurrencySafe: typeof tool.isConcurrencySafe === 'function'
      ? tool.isConcurrencySafe
      : () => isReadOnlyToolName(tool.name),
    async execute(args, exec) {
      return withScopedAbort(fiberSignal, exec?.signal, async (signal) => {
        if (signal?.aborted) {
          throw new Error(`${tool.name} aborted`)
        }
        const nextExec = signal && exec ? { ...exec, signal } : exec
        return await baseExecute.call(this, args, nextExec)
      })
    },
  }
  const label = `${pluginName ?? ctx?.name ?? 'perrylink-dsh-suite'}: ${tool.name} tool`
  if (typeof ctx?.effect === 'function') {
    return ctx.effect(() => ctx.tools.register(wrapped), label)
  }
  return ctx.tools.register(wrapped)
}
