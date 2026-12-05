/**
 * Pure plugin scorecard logic. Scores a plugin directory from seven presence
 * checks plus package.json validity. No DSH imports and no filesystem access,
 * so `node --test` runs standalone.
 */

export const CHECKS = Object.freeze([
  { id: 'package-json', label: 'package.json', weight: 25 },
  { id: 'readme', label: 'README', weight: 15 },
  { id: 'license', label: 'LICENSE', weight: 10 },
  { id: 'tests', label: 'tests', weight: 15 },
  { id: 'icon', label: 'icon', weight: 10 },
  { id: 'locale', label: 'locale resources', weight: 10 },
  { id: 'patch', label: 'cordis.patch.yml', weight: 15 },
])

const NPM_NAME = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

export function gradeFor(score) {
  const value = Number(score)
  if (!Number.isFinite(value)) return 'F'
  if (value >= 90) return 'A'
  if (value >= 80) return 'B'
  if (value >= 70) return 'C'
  if (value >= 60) return 'D'
  return 'F'
}

function parsePackageJson(value) {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { packageJson: null, error: 'package.json must contain a JSON object' }
      }
      return { packageJson: parsed, error: null }
    } catch {
      return { packageJson: null, error: 'package.json is not valid JSON' }
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { packageJson: null, error: 'package.json is missing' }
  }
  return { packageJson: value, error: null }
}

function packageCheck(pkg, parseError) {
  if (!pkg) {
    return {
      pass: false,
      detail: parseError,
      findings: [{ id: 'package-json', severity: 'error', message: parseError }],
    }
  }

  const problems = []
  if (!NPM_NAME.test(String(pkg.name ?? ''))) {
    problems.push('name is missing or not a valid npm package name')
  }
  if (!SEMVER.test(String(pkg.version ?? ''))) {
    problems.push('version is missing or not valid semver')
  }
  if (pkg.dsh?.manifestVersion !== 1) {
    problems.push('dsh.manifestVersion must be 1')
  }

  const findings = problems.map((message) => ({
    id: 'package-json',
    severity: 'error',
    message,
  }))
  const pass = problems.length === 0

  if (pass) {
    const warnings = [
      [!pkg.description, 'description is missing'],
      [!pkg.license, 'license is missing'],
      [!pkg.engines?.node, 'engines.node is missing'],
      [!pkg.dsh?.bundle?.patch, 'dsh.bundle.patch is missing'],
      [
        !Array.isArray(pkg.files) || !pkg.files.includes('cordis.patch.yml'),
        'files does not list cordis.patch.yml',
      ],
    ]
    for (const [missing, message] of warnings) {
      if (!missing) continue
      findings.push({
        id: `package-json:${message.split(' ')[0]}`,
        severity: 'warn',
        message,
      })
    }
  }

  return {
    pass,
    detail: pass ? `${pkg.name}@${pkg.version}` : problems.join('; '),
    findings,
  }
}

const FILE_CHECKS = [
  {
    id: 'readme',
    flag: 'hasReadme',
    present: 'README detected',
    missing: 'README is missing',
  },
  {
    id: 'license',
    flag: 'hasLicense',
    present: 'LICENSE detected',
    missing: 'LICENSE is missing',
  },
  {
    id: 'tests',
    flag: 'hasTests',
    present: 'test files detected',
    missing: 'no test files found',
  },
  {
    id: 'icon',
    flag: 'hasIcon',
    present: 'icon detected',
    missing: 'icon is missing',
  },
  {
    id: 'locale',
    flag: 'hasLocale',
    present: 'locale JSON resources detected',
    missing: 'locale JSON resources are missing',
  },
  {
    id: 'patch',
    flag: 'hasPatch',
    present: 'cordis.patch.yml detected',
    missing: 'cordis.patch.yml is missing',
  },
]

/**
 * Score a plugin from `{ packageJson, hasReadme, hasLicense, hasTests,
 * hasIcon, hasLocale, hasPatch }`. Returns score 0-100, grade, checks, and
 * findings. Malformed input fails checks instead of throwing.
 */
export function certify(input) {
  const files = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const checks = []
  const findings = []

  const parsed = parsePackageJson(files.packageJson)
  const pkg = packageCheck(parsed.packageJson, parsed.error)
  const packageWeight = CHECKS.find((check) => check.id === 'package-json').weight
  checks.push({
    id: 'package-json',
    label: 'package.json',
    pass: pkg.pass,
    weight: packageWeight,
    detail: pkg.detail,
  })
  findings.push(...pkg.findings)

  for (const definition of FILE_CHECKS) {
    const check = CHECKS.find((entry) => entry.id === definition.id)
    const pass = Boolean(files[definition.flag])
    const detail = pass ? definition.present : definition.missing
    checks.push({
      id: check.id,
      label: check.label,
      pass,
      weight: check.weight,
      detail,
    })
    if (!pass) {
      findings.push({ id: check.id, severity: 'error', message: detail })
    }
  }

  const score = checks.reduce((total, check) => (check.pass ? total + check.weight : total), 0)
  return {
    score: Math.max(0, Math.min(100, score)),
    grade: gradeFor(score),
    checks,
    findings,
  }
}
