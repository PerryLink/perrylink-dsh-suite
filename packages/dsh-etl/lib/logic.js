/**
 * Pure ETL pipeline planning, run-status, and lineage logic. No DSH imports,
 * no filesystem, no clock; callers supply any file I/O and handlers.
 */

export const STEP_TYPES = Object.freeze(['extract', 'transform', 'load'])

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function issue(code, message, extra = {}) {
  return { code, message, ...extra }
}

export function normalizePipeline(input) {
  const pipeline = isPlainObject(input) ? input : {}
  const errors = []
  const warnings = []
  if (!isPlainObject(input)) {
    errors.push(issue('invalid-pipeline', 'pipeline must be a JSON object'))
  } else if (!Array.isArray(pipeline.steps)) {
    errors.push(issue('invalid-steps', 'pipeline.steps must be an array'))
  }
  const rawSteps = Array.isArray(pipeline.steps) ? pipeline.steps : []
  if (Array.isArray(pipeline.steps) && rawSteps.length === 0) {
    errors.push(issue('empty-pipeline', 'pipeline has no steps'))
  }

  const steps = []
  const seen = new Set()
  rawSteps.forEach((raw, index) => {
    if (!isPlainObject(raw)) {
      warnings.push(issue('invalid-step', 'step must be a JSON object', { index }))
      return
    }
    const rawId = raw.id === undefined || raw.id === null ? '' : String(raw.id).trim()
    const id = rawId || `step-${index + 1}`
    if (!rawId) warnings.push(issue('missing-id', 'step id is missing; using a positional id', { index, step: id }))
    if (seen.has(id)) {
      errors.push(issue('duplicate-id', `duplicate step id: ${id}`, { step: id }))
      return
    }
    let type = raw.type
    if (!STEP_TYPES.includes(type)) {
      errors.push(issue('invalid-type', `step type must be extract, transform, or load: ${String(raw.type)}`, { step: id }))
      type = 'transform'
    }
    const input = raw.input === undefined || raw.input === null ? '' : String(raw.input)
    const output = raw.output === undefined || raw.output === null ? '' : String(raw.output)
    if (!input) warnings.push(issue('missing-input', 'step has no input', { step: id }))
    if (!output) warnings.push(issue('missing-output', 'step has no output', { step: id }))
    let dependsOn = []
    if (raw.dependsOn !== undefined) {
      if (Array.isArray(raw.dependsOn)) {
        dependsOn = [...new Set(raw.dependsOn.map((value) => String(value).trim()).filter(Boolean))]
      } else {
        warnings.push(issue('invalid-dependsOn', 'dependsOn must be an array; ignoring it', { step: id }))
      }
    }
    seen.add(id)
    steps.push({ id, type, input, output, dependsOn })
  })

  for (const step of steps) {
    for (const dependency of step.dependsOn) {
      if (!seen.has(dependency)) {
        errors.push(issue('missing-dependency', `step depends on an unknown step: ${dependency}`, {
          step: step.id,
          dependency,
        }))
      }
    }
  }
  return { steps, errors, warnings }
}

function findCycles(steps) {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const state = new Map()
  const stack = []
  const cycles = []
  const seenCycles = new Set()
  const visit = (id) => {
    state.set(id, 1)
    stack.push(id)
    for (const dependency of byId.get(id)?.dependsOn ?? []) {
      if (!byId.has(dependency)) continue
      const status = state.get(dependency) ?? 0
      if (status === 0) {
        visit(dependency)
      } else if (status === 1) {
        const start = stack.indexOf(dependency)
        const cycle = stack.slice(start)
        const key = [...cycle].sort().join('|')
        if (!seenCycles.has(key)) {
          seenCycles.add(key)
          cycles.push(cycle)
        }
      }
    }
    stack.pop()
    state.set(id, 2)
  }
  for (const step of steps) {
    if ((state.get(step.id) ?? 0) === 0) visit(step.id)
  }
  return cycles
}

function topologicalOrder(steps) {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const inDegree = new Map(steps.map((step) => [step.id, 0]))
  const dependents = new Map(steps.map((step) => [step.id, []]))
  for (const step of steps) {
    for (const dependency of step.dependsOn) {
      if (!byId.has(dependency)) continue
      inDegree.set(step.id, inDegree.get(step.id) + 1)
      dependents.get(dependency).push(step.id)
    }
  }
  const queue = steps.filter((step) => inDegree.get(step.id) === 0).map((step) => step.id)
  const order = []
  while (queue.length > 0) {
    const id = queue.shift()
    order.push(id)
    for (const dependent of dependents.get(id)) {
      inDegree.set(dependent, inDegree.get(dependent) - 1)
      if (inDegree.get(dependent) === 0) queue.push(dependent)
    }
  }
  return order
}

/**
 * Order a pipeline and report structural problems. `ok` is false when the
 * pipeline has errors or cycles, in which case it must not be run.
 */
export function planPipeline(input) {
  const normalized = normalizePipeline(input)
  const cycles = findCycles(normalized.steps)
  const order = topologicalOrder(normalized.steps)
  const planned = new Set(order)
  const blocked = normalized.steps.filter((step) => !planned.has(step.id)).map((step) => step.id)
  const ok = normalized.errors.length === 0 && cycles.length === 0 && order.length === normalized.steps.length
  return {
    ok,
    order,
    steps: normalized.steps,
    errors: normalized.errors,
    warnings: normalized.warnings,
    cycles,
    blocked,
    summary: {
      total: normalized.steps.length,
      planned: order.length,
      blocked: blocked.length,
      errors: normalized.errors.length,
      warnings: normalized.warnings.length,
    },
  }
}

function summarizeRun(steps) {
  const summary = { total: steps.length, succeeded: 0, failed: 0, blocked: 0 }
  for (const step of steps) {
    if (summary[step.status] !== undefined) summary[step.status] += 1
  }
  return summary
}

/**
 * Walk a planned pipeline and record one status per step. The optional
 * handler receives `(step, { results })`; it may be async and may return
 * `{ ok: false, error }` to fail a step. Dependent steps are blocked, while
 * independent steps continue.
 */
export async function runPipeline(input, handler) {
  const plan = planPipeline(input)
  if (!plan.ok) {
    const steps = plan.steps.map((step) => ({
      id: step.id,
      type: step.type,
      input: step.input,
      output: step.output,
      status: 'blocked',
      error: 'pipeline plan is not runnable',
    }))
    return { ok: false, order: [], steps, summary: summarizeRun(steps) }
  }
  const byId = new Map(plan.steps.map((step) => [step.id, step]))
  const statuses = new Map()
  const errors = new Map()
  const results = {}
  for (const id of plan.order) {
    const step = byId.get(id)
    const blockedBy = step.dependsOn.find((dependency) => statuses.get(dependency) !== 'succeeded')
    if (blockedBy) {
      statuses.set(id, 'blocked')
      errors.set(id, `dependency did not succeed: ${blockedBy}`)
      continue
    }
    try {
      const value = typeof handler === 'function'
        ? await handler(step, { results })
        : { ok: true }
      if (value && typeof value === 'object' && value.ok === false) {
        statuses.set(id, 'failed')
        errors.set(id, String(value.error ?? 'handler reported failure'))
      } else {
        results[id] = value
        statuses.set(id, 'succeeded')
      }
    } catch (error) {
      statuses.set(id, 'failed')
      errors.set(id, error instanceof Error ? error.message : String(error))
    }
  }
  const steps = plan.steps.map((step) => {
    const record = {
      id: step.id,
      type: step.type,
      input: step.input,
      output: step.output,
      status: statuses.get(step.id) ?? 'blocked',
    }
    if (errors.has(step.id)) record.error = errors.get(step.id)
    return record
  })
  return {
    ok: steps.every((step) => step.status === 'succeeded'),
    order: plan.order,
    steps,
    summary: summarizeRun(steps),
  }
}

/**
 * Describe the pipeline as nodes and edges. A dependency edge also carries
 * the artifact name when the producer output matches the consumer input; an
 * inferred data edge is added when no dependency edge exists for that pair.
 */
export function lineage(input) {
  const normalized = normalizePipeline(input)
  const nodes = normalized.steps.map((step) => ({
    id: step.id,
    type: step.type,
    input: step.input,
    output: step.output,
    dependsOn: [...step.dependsOn],
  }))
  const byId = new Map(normalized.steps.map((step) => [step.id, step]))
  const edges = []
  const seenEdges = new Set()
  const addEdge = (from, to, kind, artifact) => {
    const key = `${from}\u0000${to}\u0000${kind}`
    if (seenEdges.has(key)) return
    seenEdges.add(key)
    edges.push({ from, to, kind, artifact })
  }
  for (const step of normalized.steps) {
    for (const dependency of step.dependsOn) {
      const producer = byId.get(dependency)
      if (!producer) continue
      const artifact = producer.output && producer.output === step.input ? producer.output : ''
      addEdge(producer.id, step.id, 'dependency', artifact)
    }
  }
  for (const target of normalized.steps) {
    if (!target.input) continue
    for (const source of normalized.steps) {
      if (source.id === target.id || !source.output || source.output !== target.input) continue
      const dependencyKey = `${source.id}\u0000${target.id}\u0000dependency`
      if (seenEdges.has(dependencyKey)) continue
      addEdge(source.id, target.id, 'data', source.output)
    }
  }
  const dependencyEdges = edges.filter((edge) => edge.kind === 'dependency').length
  return {
    nodes,
    edges,
    summary: {
      nodes: nodes.length,
      edges: edges.length,
      dependencyEdges,
      dataEdges: edges.length - dependencyEdges,
    },
  }
}
