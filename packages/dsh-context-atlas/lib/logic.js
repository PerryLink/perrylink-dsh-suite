/**
 * Pure transcript-atlas logic. No DSH imports, so `node --test` can run it
 * without an installed Harness.
 */

export const CHARS_PER_TOKEN = 4
export const MIN_DUPLICATE_CHARS = 40

const COMPACTION_PATTERN = /compact|summar|truncat|prune|compress|condens/i

function text(value, fallback = '') {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function tokensOf(chars) {
  return Math.ceil(chars / CHARS_PER_TOKEN)
}

/** Flatten string, block-array, or object message content to plain text. */
export function asText(content) {
  if (typeof content === 'string') return content
  if (typeof content === 'number' || typeof content === 'boolean') return String(content)
  if (Array.isArray(content)) {
    return content.map(asText).filter((part) => part.length > 0).join('\n')
  }
  if (content && typeof content === 'object') {
    if (typeof content.text === 'string') return content.text
    if (typeof content.content === 'string') return content.content
    try {
      return JSON.stringify(content)
    } catch {
      return ''
    }
  }
  return ''
}

function splitSections(content) {
  const chunks = []
  let current = { label: null, lines: [] }
  for (const line of String(content).split(/\r?\n/)) {
    const match = /^(#{1,6})\s+(.+?)\s*$/.exec(line)
    if (match) {
      if (current.lines.length > 0) chunks.push(current)
      current = { label: match[2].trim(), lines: [line] }
    } else {
      current.lines.push(line)
    }
  }
  if (current.lines.length > 0) chunks.push(current)
  return chunks
    .map((chunk) => ({ label: chunk.label, text: chunk.lines.join('\n') }))
    .filter((chunk) => chunk.text.trim().length > 0)
}

function forEachParagraph(content, visit) {
  for (const raw of String(content).split(/\n\s*\n/)) {
    const normalized = raw.replace(/\s+/g, ' ').trim()
    if (normalized.length >= MIN_DUPLICATE_CHARS) visit(normalized)
  }
}

function preview(value) {
  const limit = 280
  return value.length > limit ? `${value.slice(0, limit - 3)}...` : value
}

/**
 * Build a context map for `{ messages, events }`. Token counts are the
 * `chars / 4` estimate, not tokenizer output.
 */
export function atlas(transcript) {
  const input = transcript && typeof transcript === 'object' ? transcript : {}
  const messages = Array.isArray(input) ? input : Array.isArray(input.messages) ? input.messages : []
  const events = Array.isArray(input.events) ? input.events : []

  const roleStats = new Map()
  const sectionStats = new Map()
  const paragraphCounts = new Map()
  const compactionEvents = []
  let totalChars = 0
  let eventChars = 0
  let messageCount = 0
  let eventCount = 0

  function addSection(label, chars) {
    const entry = sectionStats.get(label) ?? { section: label, chars: 0, count: 0 }
    entry.chars += chars
    entry.count += 1
    sectionStats.set(label, entry)
  }

  for (const raw of messages) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
    messageCount += 1
    const role = text(raw.role).toLowerCase() || 'unknown'
    const content = asText(raw.content)
    totalChars += content.length
    const roleEntry = roleStats.get(role) ?? { role, chars: 0, count: 0 }
    roleEntry.chars += content.length
    roleEntry.count += 1
    roleStats.set(role, roleEntry)

    const chunks = splitSections(content)
    const labelled = chunks.some((chunk) => chunk.label)
    for (const chunk of chunks) {
      const label = labelled
        ? chunk.label || `role:${role} (preamble)`
        : `role:${role}`
      addSection(label, chunk.text.length)
    }
    forEachParagraph(content, (paragraph) => {
      paragraphCounts.set(paragraph, (paragraphCounts.get(paragraph) ?? 0) + 1)
    })
  }

  for (let index = 0; index < events.length; index += 1) {
    const raw = events[index]
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
    eventCount += 1
    const type = text(raw.type) || 'event'
    const content = asText(raw.content)
    totalChars += content.length
    eventChars += content.length
    if (content.length > 0) addSection(`event:${type}`, content.length)
    if (COMPACTION_PATTERN.test(type)) {
      compactionEvents.push({
        type,
        index,
        chars: content.length,
        tokens: tokensOf(content.length),
      })
    }
    forEachParagraph(content, (paragraph) => {
      paragraphCounts.set(paragraph, (paragraphCounts.get(paragraph) ?? 0) + 1)
    })
  }

  const byRole = [...roleStats.values()]
    .map((entry) => ({ ...entry, tokens: tokensOf(entry.chars) }))
    .sort((left, right) => right.chars - left.chars || left.role.localeCompare(right.role))

  const bySection = [...sectionStats.values()]
    .map((entry) => ({ ...entry, tokens: tokensOf(entry.chars) }))
    .sort((left, right) => right.chars - left.chars || left.section.localeCompare(right.section))

  const duplicates = [...paragraphCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([paragraph, count]) => ({
      text: preview(paragraph),
      chars: paragraph.length,
      tokens: tokensOf(paragraph.length),
      count,
    }))
    .sort(
      (left, right) => (right.count - 1) * right.chars - (left.count - 1) * left.chars
        || right.count - left.count
        || left.text.localeCompare(right.text),
    )

  const totalTokens = tokensOf(totalChars)
  const recommendations = []
  const duplicateWaste = duplicates.reduce(
    (sum, entry) => sum + entry.tokens * (entry.count - 1),
    0,
  )
  if (duplicates.length > 0) {
    recommendations.push(
      `Remove ${duplicates.length} duplicate paragraph(s) to save about ${duplicateWaste} tokens.`,
    )
  }
  const topSection = bySection[0]
  if (topSection && totalChars > 0 && topSection.chars / totalChars > 0.4) {
    recommendations.push(
      `Section "${topSection.section}" is ${Math.round((topSection.chars / totalChars) * 100)}% of the context; trim or summarize it.`,
    )
  }
  if (compactionEvents.length > 0) {
    recommendations.push(
      `The transcript records ${compactionEvents.length} compaction event(s); keep the compacted state and drop the raw turns it replaced.`,
    )
  }
  if (totalChars > 0 && eventChars / totalChars > 0.25) {
    recommendations.push(
      `Event data is ${Math.round((eventChars / totalChars) * 100)}% of the context; keep it outside the prompt and load it on demand.`,
    )
  }
  if (totalTokens > 32000) {
    recommendations.push(
      `Context is about ${totalTokens} tokens; summarize older turns before adding more.`,
    )
  }
  const fallbacks = [
    'Keep stable reference material in a file and retrieve only the part you need.',
    'Summarize completed tool output and keep just the result you need.',
    'State instructions once in the system message instead of repeating them each turn.',
  ]
  for (const fallback of fallbacks) {
    if (recommendations.length >= 3) break
    recommendations.push(fallback)
  }

  return {
    totalChars,
    totalTokens,
    messageCount,
    eventCount,
    byRole,
    bySection,
    duplicates,
    compactionEvents,
    recommendations,
  }
}
