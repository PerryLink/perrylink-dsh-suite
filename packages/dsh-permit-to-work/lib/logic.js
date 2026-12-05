/**
 * Pure permit-to-work checks, approval recording, and summaries. No DSH
 * imports, no I/O.
 *
 * A permit is
 * `{ id, type, applicant, area, start, end, hazards, controls, approvals,
 * status }`, where approvals are `{ role, name, at }`.
 */

export const REQUIRED_FIELDS = Object.freeze([
  'id', 'type', 'applicant', 'area', 'start', 'end', 'status',
])

export const PERMIT_STATUSES = Object.freeze([
  'draft', 'pending', 'approved', 'active', 'suspended', 'closed', 'cancelled',
])

export const HIGH_RISK_CONTROLS = Object.freeze({
  'hot-work': Object.freeze({
    label: 'Hot work',
    aliases: Object.freeze(['hot work', 'hot-work', 'hotwork', '动火', '动火作业']),
    controls: Object.freeze([
      Object.freeze({ id: 'fire-watch', label: 'Fire watch', aliases: Object.freeze(['fire watch', 'fire-watch', 'firewatch', 'fire watcher', '监火', '看火']) }),
      Object.freeze({ id: 'extinguisher', label: 'Fire extinguisher', aliases: Object.freeze(['extinguisher', 'fire extinguisher', '灭火器', '消防器材']) }),
      Object.freeze({ id: 'gas-test', label: 'Gas test', aliases: Object.freeze(['gas test', 'gas testing', 'gas detection', 'gas check', '气体检测', '测爆']) }),
    ]),
  }),
  'confined-space': Object.freeze({
    label: 'Confined space',
    aliases: Object.freeze(['confined space', 'confined-space', 'confinedspace', '受限空间', '有限空间', '密闭空间']),
    controls: Object.freeze([
      Object.freeze({ id: 'gas-test', label: 'Gas test', aliases: Object.freeze(['gas test', 'gas testing', 'gas detection', '气体检测', '测氧', '测爆']) }),
      Object.freeze({ id: 'ventilation', label: 'Ventilation', aliases: Object.freeze(['ventilation', 'forced air', 'air movement', '通风', '强制通风']) }),
      Object.freeze({ id: 'attendant', label: 'Standby attendant', aliases: Object.freeze(['attendant', 'standby', 'standby person', 'watchman', '监护人', '监护']) }),
      Object.freeze({ id: 'rescue', label: 'Rescue plan', aliases: Object.freeze(['rescue plan', 'rescue', 'retrieval', '应急救援', '救援']) }),
    ]),
  }),
  'working-at-height': Object.freeze({
    label: 'Working at height',
    aliases: Object.freeze(['working at height', 'work at height', 'height work', 'working-at-height', '高处作业', '登高作业', '高空作业']),
    controls: Object.freeze([
      Object.freeze({ id: 'fall-protection', label: 'Fall protection', aliases: Object.freeze(['fall protection', 'harness', 'lanyard', '安全带', '防坠落']) }),
      Object.freeze({ id: 'barricade', label: 'Barricade', aliases: Object.freeze(['barricade', 'exclusion zone', 'cordon', '警戒', '隔离区']) }),
      Object.freeze({ id: 'rescue', label: 'Rescue plan', aliases: Object.freeze(['rescue plan', 'rescue', 'retrieval', '应急救援', '救援']) }),
    ]),
  }),
  'electrical': Object.freeze({
    label: 'Electrical work',
    aliases: Object.freeze(['electrical', 'electrical work', 'electric work', 'live work', '电气作业', '带电作业', '电气']),
    controls: Object.freeze([
      Object.freeze({ id: 'loto', label: 'Lockout/tagout', aliases: Object.freeze(['lockout', 'tagout', 'loto', 'lock out tag out', '上锁挂牌', '停电验电']) }),
      Object.freeze({ id: 'insulation', label: 'Insulation', aliases: Object.freeze(['insulation', 'insulated tools', '绝缘', '绝缘工具']) }),
      Object.freeze({ id: 'earth', label: 'Earthing', aliases: Object.freeze(['earthing', 'grounding', '接地']) }),
    ]),
  }),
  'excavation': Object.freeze({
    label: 'Excavation',
    aliases: Object.freeze(['excavation', 'digging', 'ground disturbance', '动土', '挖掘', '开挖']),
    controls: Object.freeze([
      Object.freeze({ id: 'utility-scan', label: 'Utility scan', aliases: Object.freeze(['utility scan', 'utility survey', 'cable detection', '地下管线', '管线探测']) }),
      Object.freeze({ id: 'shoring', label: 'Shoring', aliases: Object.freeze(['shoring', 'trench support', '支护', '放坡']) }),
      Object.freeze({ id: 'gas-test', label: 'Gas test', aliases: Object.freeze(['gas test', 'gas detection', '气体检测']) }),
    ]),
  }),
  'lifting': Object.freeze({
    label: 'Lifting',
    aliases: Object.freeze(['lifting', 'lift', 'hoisting', 'crane', '吊装', '起重']),
    controls: Object.freeze([
      Object.freeze({ id: 'lift-plan', label: 'Lift plan', aliases: Object.freeze(['lift plan', 'lifting plan', 'rigging plan', '吊装方案']) }),
      Object.freeze({ id: 'exclusion-zone', label: 'Exclusion zone', aliases: Object.freeze(['exclusion zone', 'barricade', 'cordon', '警戒区', '隔离区']) }),
      Object.freeze({ id: 'rigging-inspection', label: 'Rigging inspection', aliases: Object.freeze(['rigging inspection', 'sling inspection', '吊具检查', '索具检查']) }),
    ]),
  }),
})

export const REQUIRED_APPROVALS = Object.freeze([
  Object.freeze({
    role: 'area-authority',
    label: 'Area authority',
    aliases: Object.freeze(['area authority', 'area-authority', 'area owner', 'area supervisor', '区域负责人', '属地负责人', '属地主管']),
  }),
  Object.freeze({
    role: 'safety',
    label: 'Safety approval',
    aliases: Object.freeze(['safety', 'safety officer', 'safety supervisor', 'hse', '安全', '安全员', '安全负责人']),
  }),
])

const DAY_MS = 24 * 60 * 60 * 1000

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\s_/\-–—]+/g, ' ')
    .trim()
}

function toTime(value) {
  if (value instanceof Date) {
    const time = value.getTime()
    return Number.isFinite(time) ? time : null
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  const raw = text(value)
  if (!raw) return null
  const time = Date.parse(raw)
  return Number.isFinite(time) ? time : null
}

function iso(time) {
  return new Date(time).toISOString()
}

function normalizeType(value) {
  const normalized = normalizeText(value)
  for (const [key, entry] of Object.entries(HIGH_RISK_CONTROLS)) {
    const candidates = [key, ...entry.aliases]
    if (candidates.some((candidate) => normalized === normalizeText(candidate))) return key
  }
  return normalized
}

function controlSatisfies(controls, control) {
  const normalizedControls = controls.map(normalizeText)
  return control.aliases.some((alias) => {
    const needle = normalizeText(alias)
    return normalizedControls.some((entry) => entry.includes(needle))
  })
}

function roleMatches(role, aliases) {
  const normalized = normalizeText(role)
  if (!normalized) return false
  return aliases.some((alias) => normalized.includes(normalizeText(alias)))
}

function roleKey(role) {
  const required = REQUIRED_APPROVALS.find((entry) => roleMatches(role, entry.aliases))
  return required ? required.role : normalizeText(role)
}

function summarizeFindings(findings) {
  const summary = { findings: findings.length, critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  return summary
}

/**
 * Check one permit against the built-in checklist at a point in time.
 * Returns `{ id, ok, decision, phase, findings, missingControls,
 * missingApprovals, summary }`. `ok` is false when any high or critical
 * finding exists; `decision` is the operational read (ready, pending, expired,
 * blocked, cancelled, closed, or invalid).
 */
export function checkPermit(permitInput, nowInput) {
  const permit = isPlainObject(permitInput) ? permitInput : {}
  const findings = []
  const missingControls = []
  const missingApprovals = []
  const add = (severity, code, message, extra = {}) => findings.push({ severity, code, message, ...extra })

  if (!isPlainObject(permitInput)) {
    add('critical', 'invalid-permit', 'permit must be a JSON object')
  }

  const now = toTime(nowInput ?? Date.now())
  if (now === null) add('low', 'invalid-now', 'now is not a valid date; the current time was used')
  const checkedAt = now ?? Date.now()

  for (const field of REQUIRED_FIELDS) {
    const value = permit[field]
    const empty = value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
    if (empty) add('high', 'missing-field', `Missing required field: ${field}`, { field })
  }

  for (const field of ['hazards', 'controls', 'approvals']) {
    if (!Array.isArray(permit[field])) {
      add('high', 'invalid-field', `${field} must be an array`, { field })
    }
  }

  const hazards = []
  if (Array.isArray(permit.hazards)) {
    permit.hazards.forEach((hazard, index) => {
      if (text(hazard) === '') add('medium', 'invalid-hazard', `hazards[${index}] must be a non-empty string`, { index })
      else hazards.push(text(hazard))
    })
  }

  const controls = []
  if (Array.isArray(permit.controls)) {
    permit.controls.forEach((control, index) => {
      if (text(control) === '') add('medium', 'invalid-control', `controls[${index}] must be a non-empty string`, { index })
      else controls.push(text(control))
    })
  }

  const rawType = text(permit.type)
  const typeKey = normalizeType(rawType)
  const highRisk = HIGH_RISK_CONTROLS[typeKey]
  if (rawType && !highRisk) {
    add('info', 'type-not-high-risk', `No built-in high-risk control set for permit type "${rawType}"; only general checks were applied`, { type: rawType })
  }
  if (highRisk) {
    for (const control of highRisk.controls) {
      if (!controlSatisfies(controls, control)) {
        missingControls.push(control.id)
        add('high', 'missing-control', `${highRisk.label}: missing control "${control.label}"`, {
          control: control.id,
          type: typeKey,
        })
      }
    }
  } else if (hazards.length > 0 && controls.length === 0) {
    add('high', 'missing-controls', 'Hazards are listed but no controls are recorded', { hazards: hazards.length })
  }

  const start = toTime(permit.start)
  const end = toTime(permit.end)
  let phase = 'invalid'
  if (start === null) add('high', 'invalid-date', 'start must be a valid date', { field: 'start' })
  if (end === null) add('high', 'invalid-date', 'end must be a valid date', { field: 'end' })
  if (start !== null && end !== null) {
    if (end <= start) {
      add('high', 'invalid-period', 'end must be after start', { start: iso(start), end: iso(end) })
    } else if (checkedAt > end) {
      phase = 'expired'
      add('high', 'expired', `Permit expired at ${iso(end)}`, { end: iso(end) })
    } else if (checkedAt < start) {
      phase = 'not-started'
      add('medium', 'not-yet-valid', `Permit starts at ${iso(start)}`, { start: iso(start) })
    } else {
      phase = 'active'
    }
  }

  const approvals = Array.isArray(permit.approvals) ? permit.approvals : []
  const validApprovals = []
  const seenRoles = new Set()
  approvals.forEach((approval, index) => {
    if (!isPlainObject(approval)) {
      add('high', 'invalid-approval', `approvals[${index}] must be an object`, { index })
      return
    }
    const role = text(approval.role)
    const name = text(approval.name)
    const at = toTime(approval.at)
    if (!role || !name) {
      add('high', 'invalid-approval', `approvals[${index}] needs a role and a name`, { index })
      return
    }
    if (at === null) {
      add('high', 'invalid-approval-date', `approvals[${index}] has no valid approval time`, { index })
      return
    }
    if (at > checkedAt + 60_000) {
      add('medium', 'future-approval', `approvals[${index}] is dated in the future`, { index, at: iso(at) })
    }
    const key = roleKey(role)
    if (seenRoles.has(key)) {
      add('low', 'duplicate-approval', `Duplicate approval role: ${role}`, { role, index })
    }
    seenRoles.add(key)
    validApprovals.push({ role, name, at })
  })

  for (const required of REQUIRED_APPROVALS) {
    if (!validApprovals.some((approval) => roleMatches(approval.role, required.aliases))) {
      missingApprovals.push(required.role)
      add('high', 'missing-approval', `Missing ${required.label} approval`, { role: required.role })
    }
  }

  const status = normalizeText(permit.status)
  if (status && !PERMIT_STATUSES.includes(status)) {
    add('medium', 'invalid-status', `Unknown permit status: ${permit.status}`, { status })
  }
  if (status === 'cancelled') add('low', 'permit-cancelled', 'Permit is cancelled')
  if (status === 'closed') add('low', 'permit-closed', 'Permit is closed')
  if (status === 'suspended') add('high', 'permit-suspended', 'Permit is suspended')
  if (status === 'draft' || status === 'pending') {
    add('low', 'status-not-approved', `Permit status is ${status}`)
  }

  const ok = !findings.some((finding) => finding.severity === 'critical' || finding.severity === 'high')
  let decision = 'ready'
  if (!isPlainObject(permitInput) || phase === 'invalid') decision = 'invalid'
  else if (status === 'cancelled') decision = 'cancelled'
  else if (status === 'closed') decision = 'closed'
  else if (phase === 'expired') decision = 'expired'
  else if (status === 'suspended') decision = 'blocked'
  else if (phase === 'not-started') decision = 'pending'
  else if (!ok) decision = 'blocked'
  else if (status === 'draft' || status === 'pending') decision = 'pending'

  return {
    id: permit.id === undefined || permit.id === null ? '' : String(permit.id),
    ok,
    decision,
    phase,
    findings,
    missingControls,
    missingApprovals,
    summary: summarizeFindings(findings),
  }
}

/**
 * Record one approval on a permit and return a new permit. Approving is allowed
 * while other required approvals are still missing, but not when the permit is
 * expired, terminal, structurally invalid, or missing high-risk controls.
 * Returns `{ ok, permit, approval, findings, check, summary }`; the original
 * permit is never mutated.
 */
export function approvePermit(permitInput, approvalInput, nowInput) {
  const now = toTime(nowInput ?? Date.now()) ?? Date.now()
  const check = checkPermit(permitInput, now)
  const fail = (code, message, severity = 'high') => ({
    ok: false,
    permit: permitInput,
    approval: null,
    findings: [{ code, severity, message }],
    check,
    summary: check.summary,
  })

  if (!isPlainObject(permitInput)) return fail('invalid-permit', 'permit must be a JSON object', 'critical')
  const status = normalizeText(permitInput.status)
  if (status === 'cancelled' || status === 'closed') {
    return fail('permit-terminal', `Cannot approve a ${status} permit`)
  }
  if (status === 'suspended') return fail('permit-suspended', 'Cannot approve a suspended permit')
  if (check.phase === 'expired') return fail('permit-expired', 'Cannot approve an expired permit')
  if (check.phase === 'invalid') return fail('permit-invalid', 'Cannot approve a permit with invalid dates')

  const blockers = check.findings.filter((finding) => (
    (finding.severity === 'high' || finding.severity === 'critical') && finding.code !== 'missing-approval'
  ))
  if (blockers.length > 0) {
    return fail('permit-blocked', `Cannot approve: ${blockers[0].message}`)
  }

  if (!isPlainObject(approvalInput)) return fail('invalid-approval', 'approval must be a JSON object')
  const role = text(approvalInput.role)
  const name = text(approvalInput.name)
  if (!role || !name) return fail('invalid-approval', 'approval needs a role and a name')
  const atRaw = approvalInput.at
  const at = atRaw === undefined || atRaw === null || atRaw === '' ? now : toTime(atRaw)
  if (at === null) return fail('invalid-approval-date', 'approval.at must be a valid date')
  if (at > now + 60_000) return fail('future-approval', 'approval.at cannot be in the future')

  const existing = Array.isArray(permitInput.approvals) ? permitInput.approvals.filter(isPlainObject) : []
  if (existing.some((approval) => roleKey(approval.role) === roleKey(role))) {
    return fail('duplicate-approval', `An approval for role "${role}" already exists`)
  }

  const recorded = { role, name, at: iso(at) }
  const updated = {
    ...permitInput,
    approvals: [...existing, recorded],
  }

  if (status === 'draft' || status === 'pending') {
    const after = checkPermit(updated, now)
    const blocking = after.findings.some((finding) => finding.severity === 'high' || finding.severity === 'critical')
    if (after.missingApprovals.length === 0 && !blocking) updated.status = 'approved'
  }

  const final = checkPermit(updated, now)
  return {
    ok: true,
    permit: updated,
    approval: recorded,
    findings: [],
    check: final,
    summary: final.summary,
  }
}

/**
 * Summarize a permit list at a point in time: decision counts, type/status/phase
 * distributions, finding severity totals, permits expiring within 7 days, and
 * one row per permit.
 */
export function summarizePermits(permitInput, nowInput) {
  const now = toTime(nowInput ?? Date.now()) ?? Date.now()
  const warnings = []
  const permits = Array.isArray(permitInput) ? permitInput : []
  if (!Array.isArray(permitInput)) {
    warnings.push({ code: 'invalid-permits', message: 'permits must be an array of permit objects' })
  }

  const result = {
    total: permits.length,
    ready: 0,
    pending: 0,
    expired: 0,
    blocked: 0,
    cancelled: 0,
    closed: 0,
    invalid: 0,
    expiringSoon: 0,
    byType: {},
    byStatus: {},
    byPhase: {},
    findings: { total: 0, critical: 0, high: 0, medium: 0, low: 0, info: 0 },
    items: [],
    warnings,
  }

  for (const permit of permits) {
    const check = checkPermit(permit, now)
    if (result[check.decision] !== undefined) result[check.decision] += 1
    const type = normalizeType(isPlainObject(permit) ? permit.type : '') || 'unknown'
    const status = normalizeText(isPlainObject(permit) ? permit.status : '') || 'unknown'
    result.byType[type] = (result.byType[type] ?? 0) + 1
    result.byStatus[status] = (result.byStatus[status] ?? 0) + 1
    result.byPhase[check.phase] = (result.byPhase[check.phase] ?? 0) + 1
    for (const key of ['critical', 'high', 'medium', 'low', 'info']) {
      result.findings[key] += check.summary[key]
    }
    result.findings.total += check.findings.length

    const end = toTime(isPlainObject(permit) ? permit.end : undefined)
    const expiresInDays = end === null ? null : Math.ceil((end - now) / DAY_MS)
    if (check.decision === 'ready' && expiresInDays !== null && expiresInDays >= 0 && expiresInDays <= 7) {
      result.expiringSoon += 1
    }
    result.items.push({
      id: check.id,
      type: text(isPlainObject(permit) ? permit.type : ''),
      decision: check.decision,
      phase: check.phase,
      expiresInDays,
      findings: check.findings.length,
    })
  }

  return result
}
