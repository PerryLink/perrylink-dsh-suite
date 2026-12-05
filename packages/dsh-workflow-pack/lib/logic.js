/**
 * Pure workflow-template logic: normalization, structural validation,
 * dependency-cycle detection, and topological layer planning.
 *
 * No DSH imports and no filesystem access, so `node --test` can run this
 * module without an installed Harness.
 */

function asString(value) {
  return typeof value === 'string' ? value : String(value ?? '')
}

function uniqueStrings(values) {
  return [...new Set(values.map((value) => asString(value).trim()).filter(Boolean))]
}

export function normalizeWorkflow(input) {
  const template = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const steps = Array.isArray(template.steps) ? template.steps : []
  return {
    id: asString(template.id).trim(),
    name: asString(template.name ?? template.id).trim(),
    description: typeof template.description === 'string' ? template.description : '',
    steps: steps.map((step, index) => {
      const source = step && typeof step === 'object' ? step : {}
      const id = asString(source.id).trim()
      return {
        id,
        title: asString(source.title ?? id ?? '').trim() || `Step ${index + 1}`,
        dependsOn: Array.isArray(source.dependsOn) ? uniqueStrings(source.dependsOn) : [],
        inputs: Array.isArray(source.inputs) ? uniqueStrings(source.inputs) : [],
      }
    }),
  }
}

/**
 * Find one dependency cycle, if any. Returns the cycle as a path whose first
 * and last ids are equal (for example `["a", "b", "a"]`), or null.
 */
export function findCycle(input) {
  const { steps } = normalizeWorkflow(input)
  const byId = new Map()
  for (const step of steps) {
    if (step.id && !byId.has(step.id)) byId.set(step.id, step)
  }
  const state = new Map()
  const stack = []

  function visit(id) {
    const status = state.get(id) ?? 0
    if (status === 1) {
      const start = stack.indexOf(id)
      return stack.slice(start >= 0 ? start : 0).concat(id)
    }
    if (status === 2) return null
    state.set(id, 1)
    stack.push(id)
    const step = byId.get(id)
    for (const dependency of step?.dependsOn ?? []) {
      if (!byId.has(dependency)) continue
      const found = visit(dependency)
      if (found) return found
    }
    stack.pop()
    state.set(id, 2)
    return null
  }

  for (const id of byId.keys()) {
    const found = visit(id)
    if (found) return found
  }
  return null
}

/**
 * Validate a workflow template. Checks missing ids, duplicate step ids,
 * dependencies that point at unknown steps, and dependency cycles.
 * Expected bad data is reported as errors, never thrown.
 */
export function validateWorkflow(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      id: '',
      valid: false,
      stepCount: 0,
      errors: [{ code: 'invalid-template', message: 'workflow template must be an object' }],
    }
  }

  const template = normalizeWorkflow(input)
  const errors = []
  if (!template.id) {
    errors.push({ code: 'missing-id', message: 'workflow template requires a non-empty id' })
  }
  if (template.steps.length === 0) {
    errors.push({ code: 'no-steps', message: 'workflow template requires at least one step' })
  }

  const counts = new Map()
  for (const step of template.steps) {
    if (!step.id) {
      errors.push({ code: 'empty-step-id', message: 'every step requires a non-empty id' })
      continue
    }
    counts.set(step.id, (counts.get(step.id) ?? 0) + 1)
  }
  for (const [stepId, count] of counts) {
    if (count > 1) {
      errors.push({
        code: 'duplicate-step-id',
        stepId,
        count,
        message: `step id "${stepId}" appears ${count} times`,
      })
    }
  }

  const ids = new Set(counts.keys())
  for (const step of template.steps) {
    if (!step.id) continue
    for (const dependency of step.dependsOn) {
      if (!ids.has(dependency)) {
        errors.push({
          code: 'missing-dependency',
          stepId: step.id,
          dependency,
          message: `step "${step.id}" depends on unknown step "${dependency}"`,
        })
      }
    }
  }

  const cycle = findCycle(template)
  if (cycle) {
    errors.push({
      code: 'cycle',
      cycle,
      message: `dependency cycle: ${cycle.join(' -> ')}`,
    })
  }

  return {
    id: template.id,
    valid: errors.length === 0,
    stepCount: template.steps.length,
    errors,
  }
}

function publicStep(step) {
  return {
    id: step.id,
    title: step.title,
    dependsOn: [...step.dependsOn],
    inputs: [...step.inputs],
  }
}

/**
 * Build topological layers. Steps in the same layer have no dependency on
 * each other. Steps caught in a cycle, or depending on a missing step, are
 * left out of `layers` and reported in `blocked`.
 */
export function planWorkflow(input) {
  const template = normalizeWorkflow(input)
  const validation = validateWorkflow(input)
  const unique = []
  const seen = new Set()
  for (const step of template.steps) {
    if (!step.id || seen.has(step.id)) continue
    seen.add(step.id)
    unique.push(step)
  }

  const ids = new Set(unique.map((step) => step.id))
  const missingDependencies = []
  for (const step of unique) {
    for (const dependency of step.dependsOn) {
      if (!ids.has(dependency)) missingDependencies.push({ stepId: step.id, dependency })
    }
  }

  const placeable = unique.filter((step) => step.dependsOn.every((dependency) => ids.has(dependency)))
  const placed = new Set()
  const layers = []
  let remaining = placeable
  while (remaining.length > 0) {
    const ready = remaining.filter((step) => step.dependsOn.every((dependency) => placed.has(dependency)))
    if (ready.length === 0) break
    layers.push({ level: layers.length, steps: ready.map(publicStep) })
    for (const step of ready) placed.add(step.id)
    remaining = remaining.filter((step) => !placed.has(step.id))
  }

  const cycle = findCycle(template)
  const blocked = new Set([
    ...(cycle ? cycle.slice(0, -1) : []),
    ...missingDependencies.map((item) => item.stepId),
  ])
  for (const step of remaining) blocked.add(step.id)

  return {
    id: template.id,
    name: template.name,
    valid: validation.valid,
    totalSteps: unique.length,
    layers,
    order: layers.flatMap((layer) => layer.steps.map((step) => step.id)),
    cycles: cycle ?? [],
    blocked: [...blocked].sort(),
    missingDependencies,
    errors: validation.errors,
  }
}

/**
 * Summarize workflow templates for a picker. Accepts an array of templates or
 * an object map keyed by template id/filename; invalid entries are kept and
 * flagged instead of throwing.
 */
export function listTemplates(input) {
  let entries = []
  if (Array.isArray(input)) {
    entries = input.map((template, index) => ({ fallbackId: `template-${index + 1}`, template }))
  } else if (input && typeof input === 'object') {
    entries = Object.entries(input).map(([fallbackId, template]) => ({ fallbackId, template }))
  }

  return entries
    .map(({ fallbackId, template }) => {
      const normalized = normalizeWorkflow(template)
      const id = normalized.id || fallbackId
      const validation = validateWorkflow(normalized)
      return {
        id,
        name: normalized.name || id,
        stepCount: normalized.steps.length,
        valid: validation.valid,
        errorCount: validation.errors.length,
      }
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}
