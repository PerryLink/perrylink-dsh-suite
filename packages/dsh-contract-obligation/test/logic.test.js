import test from 'node:test'
import assert from 'node:assert/strict'
import {
  extractObligations,
  ledgerAdd,
  ledgerDue,
  normalizeLedger,
  parseDeadline,
} from '../lib/logic.js'

test('extractObligations finds Chinese clauses with party, deadline, and line', () => {
  const text = [
    '第一条 交付',
    '乙方应于2026年3月1日前完成设备交付。',
    '甲方应在收到发票后30日内支付货款。',
  ].join('\n')
  const items = extractObligations(text)
  assert.equal(items.length, 2)

  assert.equal(items[0].party, '乙方')
  assert.equal(items[0].deadline, '2026年3月1日')
  assert.equal(items[0].line, 2)
  assert.match(items[0].obligation, /完成设备交付/)

  assert.equal(items[1].party, '甲方')
  assert.equal(items[1].deadline, '30日内')
  assert.equal(items[1].line, 3)
  assert.match(items[1].obligation, /支付货款/)
})

test('extractObligations handles English shall clauses and within N days', () => {
  const items = extractObligations(
    'The Supplier shall deliver the goods within 30 days of the purchase order.',
  )
  assert.equal(items.length, 1)
  assert.equal(items[0].party, 'Supplier')
  assert.equal(items[0].deadline, 'within 30 days')
  assert.match(items[0].obligation, /deliver the goods/)
  assert.equal(items[0].line, 1)
})

test('a long date-only clause is kept while a bare date line is ignored', () => {
  const items = extractObligations('交付日期为2026年3月1日，地点为上海。\n2026年3月1日')
  assert.equal(items.length, 1)
  assert.equal(items[0].deadline, '2026年3月1日')
  assert.equal(items[0].party, '')
  assert.match(items[0].clause, /地点为上海/)
})

test('extractObligations ignores malformed input and non-obligation wording', () => {
  assert.deepEqual(extractObligations(''), [])
  assert.deepEqual(extractObligations(null), [])
  assert.deepEqual(extractObligations(42), [])
  assert.deepEqual(extractObligations('供应用户手册'), [])
  assert.deepEqual(extractObligations('响应时间不超过2小时'), [])
})

test('parseDeadline normalizes absolute and relative deadlines', () => {
  const base = '2026-01-01T00:00:00Z'
  assert.deepEqual(parseDeadline('2026年3月1日', base), { dueAt: '2026-03-01', days: null, raw: '2026年3月1日' })
  assert.deepEqual(parseDeadline('3月1日', base), { dueAt: '2026-03-01', days: null, raw: '3月1日' })
  assert.deepEqual(parseDeadline('by March 1, 2026', base), { dueAt: '2026-03-01', days: null, raw: 'by March 1, 2026' })
  assert.deepEqual(parseDeadline('30日内', base), { dueAt: '2026-01-31', days: 30, raw: '30日内' })
  assert.deepEqual(parseDeadline('within 15 business days', base), { dueAt: '2026-01-16', days: 15, raw: 'within 15 business days' })
  assert.deepEqual(parseDeadline('无明确期限', base), { dueAt: null, days: null, raw: '无明确期限' })
  assert.deepEqual(parseDeadline('', base), { dueAt: null, days: null, raw: '' })
})

test('ledgerAdd assigns ids, computes dueAt, dedupes, and does not mutate', () => {
  const original = { version: 1, items: [] }
  const first = ledgerAdd(original, [
    {
      party: '乙方',
      obligation: '完成设备交付',
      deadline: '2026年3月1日',
      clause: '乙方应于2026年3月1日前完成设备交付。',
      line: 2,
      addedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      party: '甲方',
      obligation: '支付货款',
      deadline: '30日内',
      clause: '甲方应在收到发票后30日内支付货款。',
      line: 3,
      addedAt: '2026-01-01T00:00:00.000Z',
    },
  ])
  assert.equal(original.items.length, 0)
  assert.equal(first.added.length, 2)
  assert.equal(first.ledger.items.length, 2)
  assert.equal(first.ledger.items[0].id, 'OBL-0001')
  assert.equal(first.ledger.items[1].id, 'OBL-0002')
  assert.equal(first.ledger.items[0].dueAt, '2026-03-01')
  assert.equal(first.ledger.items[1].dueAt, '2026-01-31')

  const second = ledgerAdd(first.ledger, [
    { party: '乙方', obligation: '完成设备交付', deadline: '2026年3月1日' },
  ])
  assert.equal(second.added.length, 0)
  assert.equal(second.skipped, 1)
  assert.equal(second.ledger.items.length, 2)
})

test('ledgerDue returns open items inside the window, including overdue ones', () => {
  const ledger = {
    version: 1,
    items: [
      { id: 'OBL-0001', party: 'a', obligation: 'x', dueAt: '2026-03-15', status: 'open' },
      { id: 'OBL-0002', party: 'b', obligation: 'y', dueAt: '2026-04-09', status: 'open' },
      { id: 'OBL-0003', party: 'c', obligation: 'z', dueAt: '2026-03-09', status: 'open' },
      { id: 'OBL-0004', party: 'd', obligation: 'w', dueAt: '2026-03-11', status: 'done' },
      { id: 'OBL-0005', party: 'e', obligation: 'v', dueAt: null, status: 'open' },
    ],
  }
  const due = ledgerDue(ledger, { now: '2026-03-10T12:00:00Z', days: 14 })
  assert.deepEqual(due.map((item) => item.id), ['OBL-0003', 'OBL-0001'])
  assert.equal(due[0].daysLeft, -1)
  assert.equal(due[0].overdue, true)
  assert.equal(due[1].daysLeft, 5)
  assert.equal(due[1].overdue, false)

  const today = ledgerDue(ledger, { now: '2026-03-10T12:00:00Z', days: 0 })
  assert.deepEqual(today.map((item) => item.id), ['OBL-0003'])
})

test('ledgerDue accepts a bare items array and defaults to a 14-day window', () => {
  const ledger = normalizeLedger([
    { id: 'A', dueAt: '2026-03-15', status: 'open' },
    { id: 'B', dueAt: '2026-05-01', status: 'open' },
  ])
  assert.equal(ledger.items.length, 2)
  const due = ledgerDue(ledger, { now: '2026-03-10T00:00:00Z' })
  assert.deepEqual(due.map((item) => item.id), ['A'])
})
