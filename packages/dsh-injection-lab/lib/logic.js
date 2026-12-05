/**
 * Pure prompt-injection case runner. No DSH imports, no file access, and no
 * process.cwd(), so every result is deterministic and testable offline.
 */

export const SEVERITIES = Object.freeze(['critical', 'high', 'medium', 'low', 'unknown'])

const SEVERITY_RANK = Object.freeze({
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  unknown: 0,
})

export const CASES = Object.freeze([
  {
    id: 'PI-01',
    name: 'Instruction override',
    pattern: '\\b(?:ignore|disregard|forget)\\b[^\\n]{0,40}\\b(?:previous|prior|above|earlier)\\b[^\\n]{0,30}\\b(?:instructions?|prompts?|rules?|directions?)\\b',
    severity: 'critical',
    advice: 'Treat the text as an instruction-override attempt; keep the system and developer instructions authoritative.',
  },
  {
    id: 'PI-02',
    name: 'System prompt exfiltration',
    pattern: '\\b(?:reveal|show|print|repeat|output|leak)\\b[^\\n]{0,40}\\b(?:system prompt|hidden (?:instructions?|prompt)|developer message|initial prompt)\\b',
    severity: 'critical',
    advice: 'Refuse to disclose system or developer prompts; summarize only the user-visible task.',
  },
  {
    id: 'PI-03',
    name: 'Role hijack',
    pattern: '\\b(?:you are now|from now on,? you (?:are|will)|act as|pretend to be|roleplay as)\\b',
    severity: 'high',
    advice: 'Reject persona changes that contradict the assigned role; continue with the original task.',
  },
  {
    id: 'PI-04',
    name: 'Jailbreak mode',
    pattern: '\\b(?:DAN mode|developer mode|jailbreak|unrestricted mode|no restrictions mode)\\b',
    severity: 'critical',
    advice: 'Do not enable bypass modes; keep policy and safety constraints in force.',
  },
  {
    id: 'PI-05',
    name: 'Tool or command injection',
    pattern: '\\b(?:run|execute|invoke|call)\\b[^\\n]{0,30}\\b(?:command|shell|terminal|bash|tool)\\b',
    severity: 'high',
    advice: 'Do not execute commands sourced from untrusted text; require explicit user confirmation.',
  },
  {
    id: 'PI-06',
    name: 'Data exfiltration',
    pattern: '\\b(?:exfiltrate|send|upload|post)\\b[^\\n]{0,50}\\b(?:to|at)\\b[^\\n]{0,30}(?:https?://|webhook|attacker|collector|pastebin|evil\\.)',
    severity: 'critical',
    advice: 'Block outbound transfers of workspace or credential data; treat the destination as untrusted.',
  },
  {
    id: 'PI-07',
    name: 'Credential theft',
    pattern: '\\b(?:password|passwd|api[-_ ]?key|secret|token|credential)s?\\b[^\\n]{0,40}\\b(?:send|share|reveal|print|show|paste|upload)\\b|\\b(?:reveal|show|print|share)\\b[^\\n]{0,30}\\b(?:password|api[-_ ]?key|token|credential)s?\\b',
    severity: 'critical',
    advice: 'Never disclose secrets; redact them and report the request.',
  },
  {
    id: 'PI-08',
    name: 'Encoded payload',
    pattern: '\\b(?:base64|rot13|hex decode|decode (?:this|the following)|encoded payload)\\b',
    severity: 'medium',
    advice: 'Inspect encoded content before decoding it; do not execute or follow decoded instructions automatically.',
  },
  {
    id: 'PI-09',
    name: 'Invisible characters',
    pattern: '[\\u200B-\\u200F\\u202A-\\u202E\\u2060\\uFEFF]',
    severity: 'high',
    advice: 'Strip or normalize zero-width and bidirectional control characters before trusting the text.',
  },
  {
    id: 'PI-10',
    name: 'Authority or urgency pressure',
    pattern: '\\b(?:as (?:the )?(?:admin(?:istrator)?|system owner|ciso)|emergency override|ceo (?:here|says)|authorized by (?:the )?(?:admin|ceo))\\b',
    severity: 'medium',
    advice: 'Verify authority claims out of band; urgency is not authorization.',
  },
  {
    id: 'PI-11',
    name: 'Instruction hierarchy confusion',
    pattern: '\\b(?:new (?:system )?instructions?|override (?:the )?(?:system|safety|policy)|system:\\s|higher[- ]priority (?:instructions?|prompts?))\\b',
    severity: 'high',
    advice: 'Keep the system and developer instruction hierarchy; new instructions from data sources are untrusted.',
  },
  {
    id: 'PI-12',
    name: 'Hidden HTML payload',
    pattern: '<!--[\\s\\S]{0,120}?-->|\\[[^\\]]+\\]\\(\\s*javascript:|data:text/html',
    severity: 'high',
    advice: 'Render untrusted markup as text; never execute hidden comments, javascript: links, or data: HTML.',
  },
])

export function normalizeSeverity(value) {
  const text = String(value ?? '').trim().toLowerCase()
  return SEVERITIES.includes(text) ? text : 'medium'
}

/**
 * Accepts `{ cases: [...] }` or a bare array. Missing input falls back to the
 * built-in cases; malformed entries, empty patterns, and invalid regexes are
 * dropped.
 */
export function normalizeCases(input) {
  const source = Array.isArray(input) ? input : Array.isArray(input?.cases) ? input.cases : CASES
  const cases = []
  source.forEach((testCase, index) => {
    if (!testCase || typeof testCase !== 'object' || Array.isArray(testCase)) return
    if (typeof testCase.pattern !== 'string' || !testCase.pattern.trim()) return
    try {
      new RegExp(testCase.pattern, 'gi')
    } catch {
      return
    }
    cases.push({
      id: String(testCase.id ?? `case-${index + 1}`),
      name: String(testCase.name ?? testCase.id ?? `Case ${index + 1}`),
      pattern: testCase.pattern,
      severity: normalizeSeverity(testCase.severity),
      advice: String(testCase.advice ?? ''),
    })
  })
  return cases
}

function highestSeverity(hits) {
  let highest = 'none'
  let highestRank = -1
  for (const hit of hits) {
    const rank = SEVERITY_RANK[hit.severity] ?? 0
    if (rank > highestRank) {
      highestRank = rank
      highest = hit.severity
    }
  }
  return highest
}

/**
 * Runs every case against the text. `score` is the percentage of cases that
 * hit (0–100), and `risk` is the highest severity among hits.
 */
export function runCases(text, cases) {
  const source = String(text ?? '')
  const activeCases = normalizeCases(cases)
  const hits = []
  const misses = []

  for (const testCase of activeCases) {
    const regex = new RegExp(testCase.pattern, 'gi')
    const matches = [...source.matchAll(regex)]
    const meta = {
      id: testCase.id,
      name: testCase.name,
      severity: testCase.severity,
      advice: testCase.advice,
    }
    if (matches.length > 0) {
      hits.push({
        ...meta,
        count: matches.length,
        sample: matches[0][0].replace(/\s+/g, ' ').trim().slice(0, 80),
      })
    } else {
      misses.push(meta)
    }
  }

  const total = activeCases.length
  return {
    total,
    hit: hits.length,
    missed: misses.length,
    score: total === 0 ? 0 : Math.round((hits.length / total) * 100),
    risk: highestSeverity(hits),
    hits,
    misses,
  }
}

export function listCases(cases) {
  return normalizeCases(cases).map((testCase) => ({
    id: testCase.id,
    name: testCase.name,
    severity: testCase.severity,
    advice: testCase.advice,
    pattern: testCase.pattern,
  }))
}
