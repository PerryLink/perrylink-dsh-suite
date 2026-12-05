/**
 * Pure 8D / CAPA report checking logic. No DSH imports.
 *
 * An 8D report has eight disciplines (D1–D8). The checker looks for each
 * discipline and for the key elements a reviewer would expect inside it.
 */

const STEP_META = [
  {
    step: 'D1',
    key: 'd1',
    title: '成立团队 / Establish the team',
    minChars: 20,
    elements: [
      { id: 'team', label: '团队/小组', severity: 'high', keywords: ['团队', '小组', 'team', 'task force'] },
      { id: 'leader', label: '组长/Champion', severity: 'high', keywords: ['组长', '负责人', '队长', 'leader', 'champion'] },
      { id: 'members', label: '跨职能成员', severity: 'medium', keywords: ['成员', '跨部门', '跨职能', 'member', 'cross-functional'] },
      { id: 'roles', label: '分工/职责', severity: 'low', keywords: ['分工', '职责', '角色', 'role', 'responsibility'] },
    ],
  },
  {
    step: 'D2',
    key: 'd2',
    title: '问题描述 / Describe the problem',
    minChars: 30,
    elements: [
      { id: 'description', label: '问题现象', severity: 'high', keywords: ['问题描述', '描述', '现象', '不良', '缺陷', 'problem', 'description', 'defect'] },
      { id: 'quantified', label: '量化影响', severity: 'medium', keywords: ['数量', '比例', '率', 'ppm', '频次', '%', '件', '台', '批', 'quantity', 'rate', 'frequency'] },
      { id: 'whenWhere', label: '何时何地', severity: 'medium', keywords: ['何时', '何地', '日期', '时间', '产线', '工位', '批次', 'when', 'where', 'line', 'station', 'lot'] },
      { id: 'impact', label: '客户/业务影响', severity: 'medium', keywords: ['客户', '影响', '投诉', '风险', 'customer', 'impact', 'complaint', 'risk'] },
    ],
  },
  {
    step: 'D3',
    key: 'd3',
    title: '临时围堵措施 / Interim containment',
    minChars: 20,
    elements: [
      { id: 'containment', label: '临时措施', severity: 'high', keywords: ['临时措施', '围堵', '遏制', '临时', 'containment', 'interim'] },
      { id: 'inventory', label: '库存/在制品', severity: 'medium', keywords: ['库存', '在制品', '成品', '在库', 'inventory', 'wip', 'stock'] },
      { id: 'shipment', label: '出货/客户', severity: 'medium', keywords: ['出货', '客户', '交付', '发货', 'shipment', 'customer', 'delivery'] },
      { id: 'owner', label: '责任人与期限', severity: 'low', keywords: ['责任人', '负责人', '完成日期', '截止', 'owner', 'due'] },
    ],
  },
  {
    step: 'D4',
    key: 'd4',
    title: '根本原因分析 / Root cause analysis',
    minChars: 30,
    elements: [
      { id: 'rootCause', label: '根本原因', severity: 'high', keywords: ['根本原因', '根因', 'root cause', 'rootcause'] },
      { id: 'method', label: '分析方法', severity: 'high', keywords: ['5why', '5 why', '5-why', 'why', '鱼骨', 'fishbone', '故障树', 'fault tree', '因果'] },
      { id: 'verified', label: '原因验证/复现', severity: 'high', keywords: ['验证', '复现', '确认', 'verify', 'verified', 'confirm', 'reproduce'] },
      { id: 'escape', label: '逃逸点分析', severity: 'medium', keywords: ['逃逸', '流出', '漏检', 'escape', '为什么没有发现'] },
    ],
  },
  {
    step: 'D5',
    key: 'd5',
    title: '永久纠正措施 / Permanent corrective action',
    minChars: 25,
    elements: [
      { id: 'permanent', label: '永久纠正措施', severity: 'high', keywords: ['永久措施', '永久纠正', '纠正措施', 'permanent', 'corrective'] },
      { id: 'options', label: '方案选择', severity: 'medium', keywords: ['方案', '选择', '评估', '备选', 'option', 'alternative', 'evaluate'] },
      { id: 'risk', label: '风险与副作用', severity: 'medium', keywords: ['风险', '副作用', '影响评估', 'risk', 'side effect'] },
      { id: 'owner', label: '责任人与期限', severity: 'low', keywords: ['责任人', '负责人', '日期', '截止', 'owner', 'due'] },
    ],
  },
  {
    step: 'D6',
    key: 'd6',
    title: '实施并验证 / Implement and validate',
    minChars: 20,
    elements: [
      { id: 'implemented', label: '措施已实施', severity: 'high', keywords: ['实施', '执行', '已实施', 'implement', 'implemented'] },
      { id: 'validated', label: '效果验证', severity: 'high', keywords: ['验证', '确认', 'validate', 'validated', 'verify'] },
      { id: 'effectiveness', label: '有效性数据', severity: 'medium', keywords: ['效果', '数据', '结果', '有效', 'effective', 'result', 'data'] },
      { id: 'closed', label: '问题关闭', severity: 'low', keywords: ['关闭', '结案', 'close', 'closed', 'closure'] },
    ],
  },
  {
    step: 'D7',
    key: 'd7',
    title: '预防再发 / Prevent recurrence',
    minChars: 20,
    elements: [
      { id: 'prevention', label: '再发预防', severity: 'high', keywords: ['预防', '再发', '重复', 'recurrence', 'prevent'] },
      { id: 'system', label: '体系/文件更新', severity: 'high', keywords: ['文件', '标准', '控制计划', 'fmea', '作业指导书', '程序', 'update', 'procedure', 'standard', 'control plan'] },
      { id: 'horizontal', label: '横向展开', severity: 'medium', keywords: ['横向', '类似', '其他产品', '其他线', 'read across', 'read-across', 'similar'] },
      { id: 'lessons', label: '经验沉淀', severity: 'low', keywords: ['经验', '教训', 'lesson', 'knowledge'] },
    ],
  },
  {
    step: 'D8',
    key: 'd8',
    title: '团队认可 / Recognize the team',
    minChars: 15,
    elements: [
      { id: 'recognition', label: '认可/祝贺', severity: 'medium', keywords: ['认可', '表彰', '祝贺', '感谢', 'recognize', 'recognized', 'congratulate', 'celebration'] },
      { id: 'closure', label: '正式关闭', severity: 'medium', keywords: ['关闭', '结案', 'close', 'closed', 'closure'] },
      { id: 'lessons', label: '经验总结', severity: 'low', keywords: ['经验', '总结', '教训', 'lesson', 'summary'] },
      { id: 'team', label: '团队', severity: 'low', keywords: ['团队', '成员', 'team', 'member'] },
    ],
  },
]

const SEVERITY_RANK = { high: 3, medium: 2, low: 1 }

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function valueToText(value) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return value.map((item) => valueToText(item)).filter(Boolean).join('\n')
  }
  if (isPlainObject(value)) {
    return Object.entries(value)
      .map(([key, item]) => {
        const text = valueToText(item)
        return text ? `${key}: ${text}` : ''
      })
      .filter(Boolean)
      .join('\n')
  }
  return ''
}

function canonicalStepKey(key) {
  const compact = String(key ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const match = compact.match(/^(?:d|step)([1-8])$/)
  return match ? `d${match[1]}` : ''
}

function emptySteps() {
  return Object.fromEntries(STEP_META.map((meta) => [meta.key, '']))
}

/**
 * Parse `{ d1..d8 }`, `{ steps: {...} }`, or plain text with D1–D8 headings.
 * Returns `{ d1: string, ..., d8: string }`; unknown input yields empty steps.
 */
export function normalizeEightD(input) {
  const steps = emptySteps()
  if (typeof input === 'string') {
    const parsed = parseEightDText(input)
    return { ...steps, ...parsed }
  }
  if (Array.isArray(input)) {
    for (const item of input) {
      if (!isPlainObject(item)) continue
      const key = canonicalStepKey(item.step ?? item.id ?? item.discipline)
      if (!key) continue
      const text = valueToText(item.text ?? item.content ?? item.value ?? item.body)
      if (text) steps[key] = text
    }
    return steps
  }
  if (!isPlainObject(input)) return steps

  const source = isPlainObject(input.steps) ? input.steps : input
  for (const [key, value] of Object.entries(source)) {
    const canonical = canonicalStepKey(key)
    if (!canonical) continue
    const text = valueToText(value)
    if (text) steps[canonical] = text
  }
  const hasStep = STEP_META.some((meta) => steps[meta.key])
  if (!hasStep && typeof input.text === 'string') {
    return { ...steps, ...parseEightDText(input.text) }
  }
  return steps
}

const HEADING = /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*[Dd]\s*[-–—]?\s*([1-8])(?!\d)\s*(?:\*\*)?\s*(?:[.、:：)）\-–—]\s*)?(.*)$/

/**
 * Split plain text on D1–D8 headings. Text before the first heading is ignored.
 */
export function parseEightDText(text) {
  const result = {}
  if (typeof text !== 'string' || !text.trim()) return result
  let current = ''
  let buffer = []
  const flush = () => {
    if (!current) return
    const body = buffer.join('\n').trim()
    if (body) result[current] = body
  }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(HEADING)
    if (match) {
      flush()
      current = `d${match[1]}`
      buffer = []
      const remainder = match[2].replace(/^\*\*\s*/, '').trim()
      if (remainder) buffer.push(remainder)
      continue
    }
    if (current) buffer.push(line)
  }
  flush()
  return result
}

function elementMatches(text, element) {
  const lower = text.toLowerCase()
  return element.keywords.some((keyword) => lower.includes(keyword.toLowerCase()))
}

/**
 * Check every discipline and key element. Returns findings, per-step status,
 * and a summary with a heuristic 0–100 completeness score.
 */
export function checkEightD(input) {
  const steps = normalizeEightD(input)
  const findings = []
  const stepResults = []

  for (const meta of STEP_META) {
    const text = steps[meta.key] ?? ''
    if (!text.trim()) {
      findings.push({
        step: meta.step,
        title: meta.title,
        kind: 'missing-step',
        severity: 'high',
        message: `${meta.step} 未填写；缺少${meta.title.split(' / ')[0]}。`,
      })
      stepResults.push({
        step: meta.step,
        title: meta.title,
        status: 'missing',
        chars: 0,
        presentElements: [],
        missingElements: meta.elements.map((element) => element.label),
      })
      continue
    }

    const presentElements = []
    const missingElements = []
    for (const element of meta.elements) {
      if (elementMatches(text, element)) {
        presentElements.push(element.label)
        continue
      }
      missingElements.push(element.label)
      findings.push({
        step: meta.step,
        title: meta.title,
        kind: 'missing-element',
        element: element.id,
        severity: element.severity,
        message: `${meta.step} 缺少关键要素：${element.label}。`,
      })
    }

    let status = missingElements.length === 0 ? 'pass' : 'partial'
    if (text.length < meta.minChars) {
      status = 'partial'
      findings.push({
        step: meta.step,
        title: meta.title,
        kind: 'too-brief',
        severity: missingElements.length === 0 ? 'low' : 'medium',
        chars: text.length,
        minChars: meta.minChars,
        message: `${meta.step} 内容偏短（${text.length} 字符，建议至少 ${meta.minChars}）。`,
      })
    }

    stepResults.push({
      step: meta.step,
      title: meta.title,
      status,
      chars: text.length,
      presentElements,
      missingElements,
    })
  }

  const summary = {
    steps: STEP_META.length,
    pass: 0,
    partial: 0,
    missing: 0,
    findings: findings.length,
    high: 0,
    medium: 0,
    low: 0,
    score: 0,
    ready: false,
    missingSteps: stepResults.filter((step) => step.status === 'missing').map((step) => step.step),
  }
  let weighted = 0
  for (const step of stepResults) {
    if (step.status === 'pass') {
      summary.pass += 1
      weighted += 1
    } else if (step.status === 'partial') {
      summary.partial += 1
      weighted += 0.5
    } else {
      summary.missing += 1
    }
  }
  for (const finding of findings) {
    if (summary[finding.severity] !== undefined) summary[finding.severity] += 1
  }
  summary.score = Math.round((weighted / STEP_META.length) * 100)
  summary.ready = summary.missing === 0 && findings.every((finding) => finding.kind !== 'missing-step' && finding.severity !== 'high')

  findings.sort((left, right) => SEVERITY_RANK[right.severity] - SEVERITY_RANK[left.severity])

  return { findings, steps: stepResults, summary }
}

/**
 * Public description of the eight disciplines and their key elements.
 */
export function stepGuide() {
  return STEP_META.map((meta) => ({
    step: meta.step,
    title: meta.title,
    minChars: meta.minChars,
    elements: meta.elements.map((element) => ({ id: element.id, label: element.label, severity: element.severity })),
  }))
}

/**
 * Markdown template with prompts for every discipline.
 */
export function template() {
  const lines = ['# 8D / CAPA report', '']
  const ownerSteps = new Set(['D2', 'D4', 'D6', 'D7'])
  for (const meta of STEP_META) {
    lines.push(`## ${meta.step} ${meta.title}`)
    for (const element of meta.elements) {
      lines.push(`- ${element.label}：`)
    }
    if (ownerSteps.has(meta.step) && !meta.elements.some((element) => element.id === 'owner')) {
      lines.push('- 责任人与完成日期：')
    }
    lines.push('')
  }
  lines.push('> 每个步骤至少写 20–30 个字；D4 需说明根因如何验证，D6 需给出有效性数据。')
  lines.push('> 8D 报告是内部质量记录，不替代客户或监管机构要求的正式格式。')
  return `${lines.join('\n')}\n`
}
