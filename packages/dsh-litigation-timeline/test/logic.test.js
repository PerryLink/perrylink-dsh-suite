import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_STAGES,
  extractTimeline,
  findGaps,
  sortTimeline,
  toCsv,
  toMarkdown,
} from '../lib/logic.js'

test('extracts ISO, Chinese, and English dates with event text', () => {
  const events = extractTimeline([
    '2026-01-02 立案受理',
    '2026年1月15日 向被告送达起诉状',
    'Jan 20, 2026 Answer filed',
    '2 February 2026 证据交换',
  ].join('\n'))
  assert.deepEqual(events.map((event) => event.date), ['2026-01-02', '2026-01-15', '2026-01-20', '2026-02-02'])
  assert.deepEqual(events.map((event) => event.text), ['立案受理', '向被告送达起诉状', 'Answer filed', '证据交换'])
  assert.equal(events[0].line, 1)
})

test('invalid calendar dates are ignored', () => {
  assert.deepEqual(extractTimeline('2026-02-30 无效日期\n2026-13-01 无效月份\n2025-02-29 非闰年'), [])
  assert.equal(extractTimeline('Feb 30, 2026 无效').length, 0)
})

test('multiple dates on one line are split into separate events', () => {
  const events = extractTimeline('2026-01-02 立案；2026-02-03 开庭')
  assert.equal(events.length, 2)
  assert.deepEqual(events.map((event) => event.text), ['立案', '开庭'])
  assert.deepEqual(events.map((event) => event.date), ['2026-01-02', '2026-02-03'])
})

test('a label before the date supplies the event text', () => {
  const events = extractTimeline('判决：2026-06-30')
  assert.equal(events.length, 1)
  assert.equal(events[0].text, '判决')
  assert.equal(events[0].raw, '2026-06-30')
})

test('duplicate date and text pairs are collapsed', () => {
  const events = extractTimeline('2026-01-02 立案\n2026-01-02 立案\n2026-01-03 送达')
  assert.equal(events.length, 2)
  assert.deepEqual(events.map((event) => event.text), ['立案', '送达'])
})

test('sortTimeline sorts, normalises text, drops invalid dates, and does not mutate', () => {
  const input = [
    { date: '2026-03-01', text: '  trial  ' },
    { date: '2026-1-2', text: 'filing' },
    { date: '2026-02-30', text: 'invalid' },
    { date: 'not-a-date', text: 'skip' },
  ]
  const sorted = sortTimeline(input)
  assert.deepEqual(sorted.map((event) => event.date), ['2026-01-02', '2026-03-01'])
  assert.deepEqual(sorted.map((event) => event.text), ['filing', 'trial'])
  assert.equal(input[0].text, '  trial  ')
  assert.equal(sortTimeline(null).length, 0)
})

test('findGaps reports consecutive gaps, missing stages, and coverage', () => {
  const timeline = [
    { date: '2026-01-01', text: '立案 filing' },
    { date: '2026-01-10', text: '送达 service' },
    { date: '2026-03-01', text: '开庭 trial' },
    { date: '2026-03-20', text: '判决 judgment' },
  ]
  const report = findGaps(timeline, DEFAULT_STAGES)
  assert.equal(report.events, 4)
  assert.equal(report.spanDays, 78)
  assert.deepEqual(report.gaps.map((gap) => gap.days), [9, 50, 19])
  assert.equal(report.largestGapDays, 50)
  assert.deepEqual(report.missingStages.map((stage) => stage.stage), ['answer', 'discovery'])
  assert.equal(report.matchedStages.length, 4)
  assert.equal(report.stageCoverage, 67)
})

test('findGaps accepts stage objects with aliases and handles an empty timeline', () => {
  const report = findGaps(
    [{ date: '2026-01-01', text: '法院已立案' }],
    [{ stage: 'filing', aliases: ['立案'] }, { stage: 'trial', aliases: ['开庭'] }],
  )
  assert.deepEqual(report.matchedStages.map((stage) => stage.stage), ['filing'])
  assert.deepEqual(report.missingStages.map((stage) => stage.stage), ['trial'])
  assert.equal(report.stageCoverage, 50)

  const empty = findGaps([], ['filing', 'trial'])
  assert.equal(empty.events, 0)
  assert.equal(empty.largestGapDays, 0)
  assert.deepEqual(empty.missingStages.map((stage) => stage.stage), ['filing', 'trial'])
  assert.equal(empty.stageCoverage, 0)
  assert.equal(findGaps([], []).stageCoverage, 100)
})

test('toMarkdown renders a sorted table and escapes pipes', () => {
  const markdown = toMarkdown([
    { date: '2026-02-01', text: 'Hearing | motion' },
    { date: '2026-01-01', text: 'Filing' },
  ], { title: 'Case chronology' })
  assert.equal(markdown.startsWith('# Case chronology\n'), true)
  assert.equal(markdown.includes('| 2026-01-01 | Filing |'), true)
  assert.equal(markdown.includes('| 2026-02-01 | Hearing \\| motion |'), true)
  assert.equal(markdown.indexOf('2026-01-01') < markdown.indexOf('2026-02-01'), true)
  assert.equal(toMarkdown([]).includes('_No dated events found._'), true)
})

test('toCsv quotes cells and guards formula injection', () => {
  const csv = toCsv([
    { date: '2026-01-01', text: 'Motion, "in limine"' },
    { date: '2026-01-02', text: '=HYPERLINK("http://x")' },
  ])
  assert.equal(csv.startsWith('date,event\n'), true)
  assert.equal(csv.includes('"Motion, ""in limine"""'), true)
  assert.equal(csv.includes(`'=HYPERLINK(""http://x"")`), true)
  assert.equal(toCsv([]), 'date,event\n')
})

test('empty and malformed text produce no events', () => {
  assert.deepEqual(extractTimeline(''), [])
  assert.deepEqual(extractTimeline(null), [])
  assert.deepEqual(extractTimeline('no dates here'), [])
  assert.deepEqual(extractTimeline(12345), [])
})
