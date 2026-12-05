/**
 * Pure PIPL/GDPR privacy impact assessment logic. No DSH imports.
 *
 * The assessment is a screening aid: it maps a described processing plan to
 * common legal controls, then reports gaps. It is not a legal opinion.
 */

export const CONSENT_LEVELS = ['none', 'implied', 'explicit', 'written', 'unknown']

const SENSITIVE_CATEGORIES = [
  {
    id: 'biometric',
    label: '生物识别信息',
    keywords: ['biometric', 'fingerprint', 'face', 'voiceprint', 'iris', '生物识别', '指纹', '人脸', '虹膜', '声纹'],
  },
  {
    id: 'religion',
    label: '宗教信仰',
    keywords: ['religion', 'religious', 'belief', '宗教', '信仰'],
  },
  {
    id: 'specific-identity',
    label: '特定身份',
    keywords: ['id card', 'identity card', 'passport', 'national id', '身份证', '护照', '证件号'],
  },
  {
    id: 'health',
    label: '医疗健康',
    keywords: ['health', 'medical', 'diagnosis', 'genetic', 'dna', '健康', '医疗', '病历', '诊断', '基因'],
  },
  {
    id: 'financial',
    label: '金融账户',
    keywords: ['financial', 'bank account', 'bank card', 'credit card', 'payment account', '金融', '银行', '银行卡', '账户', '征信'],
  },
  {
    id: 'location',
    label: '行踪轨迹',
    keywords: ['location', 'gps', 'tracking', 'whereabouts', '位置', '定位', '行踪', '轨迹'],
  },
  {
    id: 'minor',
    label: '不满十四周岁未成年人信息',
    keywords: ['minor', 'child', 'children', 'under 14', '未成年', '儿童', '十四周岁'],
  },
]

const GENERIC_PURPOSES = [
  '提升服务',
  '优化服务',
  '改进服务',
  '业务需要',
  '运营需要',
  '提升体验',
  'improve service',
  'improve services',
  'product improvement',
  'business needs',
]

const CONSENT_ALIASES = new Map([
  ['none', 'none'],
  ['no', 'none'],
  ['false', 'none'],
  ['0', 'none'],
  ['无', 'none'],
  ['未取得', 'none'],
  ['不同意', 'none'],
  ['拒绝', 'none'],
  ['implied', 'implied'],
  ['implicit', 'implied'],
  ['默认', 'implied'],
  ['隐含', 'implied'],
  ['推定', 'implied'],
  ['explicit', 'explicit'],
  ['express', 'explicit'],
  ['opt-in', 'explicit'],
  ['opt in', 'explicit'],
  ['yes', 'explicit'],
  ['true', 'explicit'],
  ['1', 'explicit'],
  ['明示', 'explicit'],
  ['同意', 'explicit'],
  ['已同意', 'explicit'],
  ['written', 'written'],
  ['signed', 'written'],
  ['separate', 'written'],
  ['书面', 'written'],
  ['签署', 'written'],
  ['单独同意', 'written'],
])

const MECHANISM_ALIASES = [
  { type: 'scc', keywords: ['scc', 'standard contractual clause', '标准合同', '标准条款'] },
  { type: 'assessment', keywords: ['security assessment', 'security review', '安全评估', '安全审查'] },
  { type: 'certification', keywords: ['certification', '认证'] },
  { type: 'adequacy', keywords: ['adequacy', 'adequate', '充分性', '充分保护'] },
]

const SEVERITY_RANK = { high: 3, medium: 2, low: 1 }

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function isTrue(value) {
  if (value === true) return true
  if (typeof value !== 'string') return false
  return ['true', 'yes', 'y', '1', 'signed', 'done', '有', '是', '已签署', '已完成'].includes(value.trim().toLowerCase())
}

function toStringList(value) {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : item?.name ?? item?.type ?? item?.label))
      .filter((item) => typeof item === 'string' && item.trim())
      .map((item) => item.trim())
  }
  if (typeof value === 'string') {
    return value
      .split(/[,，;；\n|、]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  if (isPlainObject(value)) return Object.keys(value).filter((key) => value[key])
  return [String(value)]
}

function dedupe(values) {
  const seen = new Set()
  const result = []
  for (const value of values) {
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(value)
  }
  return result
}

export function normalizeConsent(value) {
  if (value === true) return { level: 'explicit', evidence: '', separate: false }
  if (value === false) return { level: 'none', evidence: '', separate: false }
  if (value === null || value === undefined || value === '') {
    return { level: 'unknown', evidence: '', separate: false }
  }
  if (typeof value === 'string') {
    const level = CONSENT_ALIASES.get(value.trim().toLowerCase()) ?? 'unknown'
    return { level, evidence: '', separate: level === 'written' }
  }
  if (!isPlainObject(value)) return { level: 'unknown', evidence: '', separate: false }
  const raw = value.level ?? value.status ?? value.type ?? value.basis ?? ''
  const level = CONSENT_ALIASES.get(String(raw).trim().toLowerCase()) ?? 'unknown'
  const separate = isTrue(value.separate ?? value.separateConsent ?? value.specific)
  return {
    level,
    evidence: String(value.evidence ?? value.record ?? value.proof ?? '').trim(),
    separate: separate || level === 'written',
  }
}

export function normalizeCrossBorder(value) {
  if (value === null || value === undefined || value === false || value === 0) {
    return { required: false, countries: [], mechanism: '', mechanismType: '' }
  }
  if (value === true) return { required: true, countries: [], mechanism: '', mechanismType: '' }
  if (typeof value === 'string') {
    const mechanism = value.trim()
    if (isFalse(mechanism)) return { required: false, countries: [], mechanism: '', mechanismType: '' }
    return { required: true, countries: [], mechanism, mechanismType: mechanismTypeOf(mechanism) }
  }
  if (!isPlainObject(value)) {
    return { required: true, countries: [], mechanism: '', mechanismType: '' }
  }
  const required = value.required === undefined
    ? true
    : !isFalse(value.required)
  const countries = toStringList(value.countries ?? value.destinations ?? value.country)
  const mechanism = String(value.mechanism ?? value.safeguard ?? value.basis ?? '').trim()
  return {
    required,
    countries,
    mechanism,
    mechanismType: mechanismTypeOf(mechanism),
  }
}

function isFalse(value) {
  if (value === false) return true
  if (typeof value !== 'string') return false
  return ['false', 'no', 'n', '0', '否', '不需要', '无'].includes(value.trim().toLowerCase())
}

function mechanismTypeOf(mechanism) {
  const lower = String(mechanism ?? '').toLowerCase()
  if (!lower) return ''
  for (const entry of MECHANISM_ALIASES) {
    if (entry.keywords.some((keyword) => lower.includes(keyword))) return entry.type
  }
  return 'unrecognized'
}

export function normalizeThirdParties(value) {
  if (value === null || value === undefined) return []
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return []
    return Array.from({ length: Math.min(50, Math.trunc(value)) }, (_, index) => ({
      name: `third-party-${index + 1}`,
      dpa: false,
      crossBorder: false,
      purpose: '',
    }))
  }
  if (typeof value === 'string') {
    return toStringList(value).map((name) => ({ name, dpa: false, crossBorder: false, purpose: '' }))
  }
  if (isPlainObject(value) && !Array.isArray(value)) {
    const items = Array.isArray(value.items) ? value.items : null
    if (items) return normalizeThirdParties(items)
    if (value.count !== undefined && !value.name) return normalizeThirdParties(Number(value.count))
  }
  const list = Array.isArray(value) ? value : [value]
  return list
    .filter((item) => item !== null && item !== undefined)
    .map((item, index) => {
      if (typeof item === 'string') {
        return { name: item.trim() || `third-party-${index + 1}`, dpa: false, crossBorder: false, purpose: '' }
      }
      if (!isPlainObject(item)) {
        return { name: `third-party-${index + 1}`, dpa: false, crossBorder: false, purpose: '' }
      }
      return {
        name: String(item.name ?? item.id ?? `third-party-${index + 1}`).trim(),
        dpa: isTrue(item.dpa ?? item.hasDpa ?? item.agreement ?? item.signed ?? item.contract),
        crossBorder: isTrue(item.crossBorder ?? item.overseas ?? item.cross_border),
        purpose: String(item.purpose ?? '').trim(),
      }
    })
}

export function normalizePrivacyInput(input) {
  const source = isPlainObject(input) ? input : {}
  const rawRetention = source.retentionDays ?? source.retention_days ?? source.retention
  const retentionNumber = Number(rawRetention)
  const retentionDays = rawRetention === '' || rawRetention === null || rawRetention === undefined
    || !Number.isFinite(retentionNumber) || retentionNumber <= 0
    ? null
    : Math.trunc(retentionNumber)
  const dataTypes = dedupe(toStringList(source.dataTypes ?? source.data_types ?? source.types))
  const purpose = String(source.purpose ?? '').trim()
  const consent = normalizeConsent(source.consent)
  const crossBorder = normalizeCrossBorder(source.crossBorder ?? source.cross_border)
  const thirdParties = normalizeThirdParties(source.thirdParties ?? source.third_parties)
  const dpiaCompleted = isTrue(source.dpia ?? source.dpiaCompleted ?? source.impactAssessment ?? source.impact_assessment)
  return {
    dataTypes,
    purpose,
    retentionDays,
    crossBorder,
    consent,
    thirdParties,
    dpiaCompleted,
  }
}

export function sensitiveCategoriesOf(dataTypes) {
  const found = new Map()
  for (const type of dataTypes) {
    const lower = type.toLowerCase()
    for (const category of SENSITIVE_CATEGORIES) {
      if (category.keywords.some((keyword) => lower.includes(keyword))) {
        found.set(category.id, { id: category.id, label: category.label })
      }
    }
  }
  return [...found.values()]
}

function finding(level, id, topic, message, basis, recommendation) {
  return { id, level, topic, message, basis, recommendation }
}

function control(id, level, controlName, why, fix) {
  return { id, level, control: controlName, why, fix }
}

function riskOf(findings) {
  let risk = 'low'
  for (const item of findings) {
    if (SEVERITY_RANK[item.level] > SEVERITY_RANK[risk]) risk = item.level
  }
  return risk
}

function isGenericPurpose(purpose) {
  const lower = purpose.toLowerCase()
  return GENERIC_PURPOSES.some((phrase) => lower.includes(phrase))
}

function isShortPurpose(purpose) {
  return /[\u3400-\u9fff]/.test(purpose) ? purpose.length < 4 : purpose.length < 10
}

/**
 * Assess a processing plan and return findings, missing controls, and
 * recommendations. Malformed input is normalized instead of throwing.
 */
export function assessPrivacy(input) {
  const plan = normalizePrivacyInput(input)
  const sensitive = sensitiveCategoriesOf(plan.dataTypes)
  const findings = []
  const missingControls = []

  if (plan.dataTypes.length === 0) {
    findings.push(finding(
      'high',
      'data-types-missing',
      'data-inventory',
      '未提供个人信息的类型清单，无法判断敏感个人信息与最小必要范围。',
      'PIPL 第 51 条；GDPR Art. 30',
      '先列出个人信息的字段、来源、存储位置与使用目的，再决定是否需要 DPIA。',
    ))
  }

  if (!plan.purpose) {
    findings.push(finding(
      'high',
      'purpose-missing',
      'purpose-limitation',
      '未说明处理目的，目的限定与告知同意均无法成立。',
      'PIPL 第 6、17 条；GDPR Art. 5(1)(b), 13',
      '为每类数据写明具体、明确、合理的目的，并说明不用于其他目的。',
    ))
  } else if (isShortPurpose(plan.purpose) || isGenericPurpose(plan.purpose)) {
    findings.push(finding(
      'low',
      'purpose-vague',
      'purpose-limitation',
      `处理目的“${plan.purpose}”过于笼统，难以支持目的限定与必要性论证。`,
      'PIPL 第 6 条；GDPR Art. 5(1)(b)',
      '把目的拆成可验证的业务场景，并写明不收集与该场景无关的字段。',
    ))
  }

  if (plan.consent.level === 'none' || plan.consent.level === 'unknown') {
    findings.push(finding(
      'high',
      'consent-missing',
      'lawful-basis',
      plan.consent.level === 'none'
        ? '输入声明未取得同意，且未给出其他合法性基础。'
        : '未说明合法性基础或同意状态。',
      'PIPL 第 13、14 条；GDPR Art. 6, 7',
      '确认适用同意、合同履行、法定义务等哪一种合法性基础，并保存相应记录。',
    ))
  } else if (plan.consent.level === 'implied') {
    findings.push(finding(
      'medium',
      'consent-implied',
      'lawful-basis',
      '仅有默示/推定同意；PIPL 下同意应当是自愿、明确作出的。',
      'PIPL 第 14 条；GDPR Art. 7',
      '改为明示勾选或签署，并保留时间、渠道与文本版本。',
    ))
  }

  if (sensitive.length > 0) {
    const strong = plan.consent.separate || plan.consent.level === 'written'
    if (!strong) {
      findings.push(finding(
        plan.consent.level === 'explicit' ? 'medium' : 'high',
        'sensitive-consent',
        'sensitive-data',
        `涉及敏感个人信息（${sensitive.map((item) => item.label).join('、')}），未见单独同意或书面同意记录。`,
        'PIPL 第 28、29 条；GDPR Art. 9',
        '对每一项敏感信息取得单独同意，并说明处理必要性及对个人权益的影响。',
      ))
    }
    if (sensitive.length >= 3) {
      findings.push(finding(
        'medium',
        'sensitive-breadth',
        'data-minimization',
        `同时处理 ${sensitive.length} 类敏感个人信息，范围偏宽。`,
        'PIPL 第 6、28 条；GDPR Art. 5(1)(c)',
        '逐项证明必要性，能去标识化或聚合的字段不保留原始值。',
      ))
    }
  }

  if (plan.retentionDays === null) {
    findings.push(finding(
      'high',
      'retention-missing',
      'storage-limitation',
      '未给出留存期限，无法满足最短必要与到期删除要求。',
      'PIPL 第 19、47 条；GDPR Art. 5(1)(e), 17',
      '为每类数据设定留存天数或触发删除的事件，并配置到期删除/匿名化。',
    ))
  } else if (plan.retentionDays > 3650) {
    findings.push(finding(
      'medium',
      'retention-long',
      'storage-limitation',
      `留存期限 ${plan.retentionDays} 天（超过 10 年），需说明长期保留的必要性。`,
      'PIPL 第 19 条；GDPR Art. 5(1)(e)',
      '按诉讼时效、会计归档等法定义务确定上限，到期即删除或匿名化。',
    ))
  } else if (plan.retentionDays > 1825) {
    findings.push(finding(
      'low',
      'retention-above-five-years',
      'storage-limitation',
      `留存期限 ${plan.retentionDays} 天（超过 5 年），建议复核必要性。`,
      'PIPL 第 19 条；GDPR Art. 5(1)(e)',
      '逐年复核留存清单，删除不再需要的数据。',
    ))
  }

  if (plan.crossBorder.required) {
    if (plan.crossBorder.countries.length === 0) {
      findings.push(finding(
        'medium',
        'cross-border-destinations',
        'cross-border',
        '声明存在跨境传输，但未列出接收方所在国家或地区。',
        'PIPL 第 38、39 条；GDPR Art. 44, 46',
        '列出每个接收方、所在法域、传输字段与传输方式。',
      ))
    }
    if (!plan.crossBorder.mechanismType) {
      findings.push(finding(
        'high',
        'cross-border-mechanism',
        'cross-border',
        '跨境传输未说明合规路径（安全评估、标准合同、认证或充分性认定）。',
        'PIPL 第 38 条；GDPR Art. 45-46',
        '按出境规模与数据类型选择并记录合规路径，签署相应标准合同或完成评估。',
      ))
    } else if (plan.crossBorder.mechanismType === 'unrecognized') {
      findings.push(finding(
        'medium',
        'cross-border-mechanism-unclear',
        'cross-border',
        `跨境机制“${plan.crossBorder.mechanism}”无法对应到已知合规路径。`,
        'PIPL 第 38 条；GDPR Art. 46',
        '写明机制全称、签署主体、生效日期与覆盖的接收方。',
      ))
    }
  }

  const unagreed = plan.thirdParties.filter((party) => !party.dpa)
  if (unagreed.length > 0) {
    findings.push(finding(
      'medium',
      'third-party-agreement',
      'third-party',
      `${unagreed.length} 个第三方未见委托处理/共享协议（DPA）。`,
      'PIPL 第 21、23 条；GDPR Art. 28',
      '与每个处理者签署数据处理协议，明确目的、期限、安全措施与返还/删除义务。',
    ))
    if (plan.crossBorder.required && unagreed.some((party) => party.crossBorder)) {
      findings.push(finding(
        'high',
        'third-party-cross-border',
        'third-party',
        '存在跨境第三方且无协议，数据出境链条不可核验。',
        'PIPL 第 38、39 条；GDPR Art. 28, 46',
        '补齐跨境接收方清单、协议与出境合规路径，并告知个人。',
      ))
    }
  }

  if (plan.dataTypes.length >= 10) {
    findings.push(finding(
      'low',
      'data-minimization',
      'data-minimization',
      `字段类型达到 ${plan.dataTypes.length} 类，建议复核最小必要。`,
      'PIPL 第 6 条；GDPR Art. 5(1)(c)',
      '删去与目的无直接关系的字段，优先使用聚合或去标识化数据。',
    ))
  }

  const dpiaRequired = sensitive.length > 0 || plan.crossBorder.required || plan.thirdParties.length > 0
  if (dpiaRequired && !plan.dpiaCompleted) {
    findings.push(finding(
      'medium',
      'dpia-missing',
      'accountability',
      '存在敏感信息、跨境传输或委托处理，但未见个人信息保护影响评估（DPIA）记录。',
      'PIPL 第 55、56 条；GDPR Art. 35',
      '完成 DPIA 并保存至少三年，记录必要性、影响与缓解措施。',
    ))
  }

  if (plan.dataTypes.length > 0 && !['explicit', 'written'].includes(plan.consent.level)) {
    missingControls.push(control(
      'lawful-basis',
      plan.consent.level === 'implied' ? 'medium' : 'high',
      '合法性基础与同意记录',
      '没有可核验的同意或其他合法性基础记录。',
      '建立同意台账：主体、时间、渠道、文本版本、撤回方式。',
    ))
  }
  if (sensitive.length > 0 && !(plan.consent.separate || plan.consent.level === 'written')) {
    missingControls.push(control(
      'separate-consent',
      'high',
      '敏感个人信息单独同意',
      '敏感个人信息需要单独同意，不能与其他条款捆绑。',
      '为敏感字段设置独立勾选项，并记录处理必要性与影响说明。',
    ))
  }
  if (!plan.purpose || isGenericPurpose(plan.purpose) || isShortPurpose(plan.purpose)) {
    missingControls.push(control(
      'purpose-specification',
      'high',
      '目的限定说明',
      '目的缺失或过于笼统，无法支持必要性论证。',
      '写出具体业务目的、数据字段映射与不使用的场景。',
    ))
  }
  if (plan.retentionDays === null || plan.retentionDays > 1825) {
    missingControls.push(control(
      'retention-policy',
      plan.retentionDays === null ? 'high' : 'medium',
      '留存期限与删除机制',
      '留存期限未给出或偏长，缺少到期删除证据。',
      '按数据类别设置留存天数与删除触发器，保留删除日志。',
    ))
  }
  if (plan.crossBorder.required && plan.crossBorder.countries.length === 0) {
    missingControls.push(control(
      'cross-border-destinations',
      'medium',
      '跨境接收方清单',
      '未列明数据接收方所在国家或地区。',
      '维护接收方、法域、字段、传输方式与合规路径清单。',
    ))
  }
  if (plan.crossBorder.required && !['scc', 'assessment', 'certification', 'adequacy'].includes(plan.crossBorder.mechanismType)) {
    missingControls.push(control(
      'cross-border-mechanism',
      'high',
      '跨境传输合规路径',
      '未选择或未记录安全评估、标准合同、认证等路径。',
      '选择路径、签署文件、完成备案或评估，并留存证明材料。',
    ))
  }
  if (unagreed.length > 0) {
    missingControls.push(control(
      'third-party-dpa',
      'medium',
      '委托处理/共享协议',
      '存在无数据处理协议的第三方。',
      '补签 DPA，约定处理目的、期限、安全措施、审计与删除义务。',
    ))
  }
  if (dpiaRequired && !plan.dpiaCompleted) {
    missingControls.push(control(
      'dpia-record',
      'medium',
      '个人信息保护影响评估记录',
      '触发 DPIA 的情形未见评估记录。',
      '完成并归档 DPIA，至少保存三年，重大变化时重新评估。',
    ))
  }

  findings.sort((left, right) => SEVERITY_RANK[right.level] - SEVERITY_RANK[left.level])

  const summary = {
    dataTypes: plan.dataTypes,
    sensitiveTypes: sensitive,
    purpose: plan.purpose,
    retentionDays: plan.retentionDays,
    consent: plan.consent.level,
    consentSeparate: plan.consent.separate,
    crossBorder: plan.crossBorder.required,
    crossBorderCountries: plan.crossBorder.countries,
    crossBorderMechanism: plan.crossBorder.mechanismType || 'none',
    thirdParties: plan.thirdParties.length,
    dpiaCompleted: plan.dpiaCompleted,
    high: 0,
    medium: 0,
    low: 0,
  }
  for (const item of findings) {
    if (summary[item.level] !== undefined) summary[item.level] += 1
  }

  const recommendations = []
  const seen = new Set()
  for (const item of findings) {
    const text = item.recommendation
    if (text && !seen.has(text)) {
      seen.add(text)
      recommendations.push(text)
    }
  }
  for (const item of missingControls) {
    const text = item.fix
    if (text && !seen.has(text)) {
      seen.add(text)
      recommendations.push(text)
    }
  }

  const risk = riskOf(findings)
  const penalty = summary.high * 20 + summary.medium * 8 + summary.low * 3 + missingControls.length * 2
  const score = Math.max(0, Math.min(100, 100 - penalty))

  return {
    risk,
    score,
    findings,
    missingControls,
    recommendations,
    summary,
  }
}

/**
 * Eight-item privacy control checklist. Each item names the control, the
 * evidence a reviewer should ask for, and the legal anchor.
 */
export function checklist() {
  return [
    {
      id: 'PRIV-01',
      title: '合法性基础与同意记录 / Lawful basis and consent',
      requirement: '逐项说明适用同意、合同履行、法定义务等哪一种合法性基础，并保存可核验记录。',
      evidence: '同意文本、勾选截图、签署页、时间戳、渠道与版本号。',
      basis: 'PIPL 第 13、14 条；GDPR Art. 6, 7',
      level: 'high',
    },
    {
      id: 'PRIV-02',
      title: '目的限定与最小必要 / Purpose limitation',
      requirement: '每类数据对应具体目的，只收集实现目的所必需的字段。',
      evidence: '数据字段—目的映射表、必要性说明、字段下线记录。',
      basis: 'PIPL 第 6 条；GDPR Art. 5(1)(b)(c)',
      level: 'high',
    },
    {
      id: 'PRIV-03',
      title: '数据分类分级 / Data inventory',
      requirement: '识别个人信息与敏感个人信息，标注来源、存储位置、访问者。',
      evidence: '数据清单、分类分级表、数据流图。',
      basis: 'PIPL 第 28、51 条；GDPR Art. 30',
      level: 'high',
    },
    {
      id: 'PRIV-04',
      title: '敏感信息单独同意 / Separate consent',
      requirement: '生物识别、医疗健康、金融账户、行踪轨迹等敏感信息取得单独同意并说明必要性与影响。',
      evidence: '独立勾选项、单独同意书、敏感字段清单。',
      basis: 'PIPL 第 28、29 条；GDPR Art. 9',
      level: 'high',
    },
    {
      id: 'PRIV-05',
      title: '留存期限与删除 / Retention and deletion',
      requirement: '按类别设定留存期限或删除触发事件，到期删除或匿名化。',
      evidence: '留存策略、定时删除任务、删除/匿名化日志。',
      basis: 'PIPL 第 19、47 条；GDPR Art. 5(1)(e), 17',
      level: 'medium',
    },
    {
      id: 'PRIV-06',
      title: '跨境传输合规路径 / Cross-border transfer',
      requirement: '明确接收方与法域，选择安全评估、标准合同、认证或充分性认定，并履行告知与单独同意。',
      evidence: '接收方清单、标准合同、评估/备案文件、告知文本。',
      basis: 'PIPL 第 38、39 条；GDPR Art. 44-46',
      level: 'high',
    },
    {
      id: 'PRIV-07',
      title: '第三方与委托处理协议 / Processor agreements',
      requirement: '与每个处理者签署数据处理协议，约定目的、期限、安全措施、审计与删除义务。',
      evidence: 'DPA 清单、供应商尽调、审计报告、分包披露。',
      basis: 'PIPL 第 21、23 条；GDPR Art. 28',
      level: 'medium',
    },
    {
      id: 'PRIV-08',
      title: '权利响应与安全事件 / Rights and incidents',
      requirement: '提供查阅、更正、删除、撤回同意、转移的渠道，并建立泄露通知与 DPIA 归档。',
      evidence: '权利请求流程、响应时限记录、泄露预案、DPIA 报告。',
      basis: 'PIPL 第 44-47、55-57 条；GDPR Art. 15-20, 33-35',
      level: 'medium',
    },
  ]
}
