import test from 'node:test'
import assert from 'node:assert/strict'
import { reconcile, toCsv } from '../lib/logic.js'

const invoice = { no: 'INV-1', date: '2026-01-01', amount: 100, tax: 6 }
const filing = { no: 'INV-1', date: '2026-01-02', amount: 100, tax: 6 }
const ledger = { no: 'INV-1', date: '2026-01-03', amount: 100, tax: 6 }

test('fully matching records produce a clean result', () => {
  const result = reconcile({ invoices: [invoice], filings: [filing], ledger: [ledger] })
  assert.equal(result.matched.length, 1)
  assert.equal(result.matched[0].amount, 100)
  assert.equal(result.matched[0].filingAmount, 100)
  assert.equal(result.matched[0].ledgerTax, 6)
  assert.equal(result.missingInFiling.length, 0)
  assert.equal(result.missingInLedger.length, 0)
  assert.equal(result.summary.ok, true)
})

test('missing filing and ledger records are reported per side', () => {
  const result = reconcile({
    invoices: [invoice, { no: 'INV-2', date: '2026-02-01', amount: 50, tax: 3 }],
    filings: [filing],
    ledger: [{ no: 'INV-9', date: '2026-03-01', amount: 1, tax: 0 }],
  })
  assert.deepEqual(result.missingInFiling.map((row) => row.no), ['INV-2'])
  assert.deepEqual(result.missingInLedger.map((row) => row.no), ['INV-1', 'INV-2'])
  assert.equal(result.summary.orphanFilings, 0)
  assert.equal(result.summary.orphanLedger, 1)
  assert.equal(result.summary.ok, false)
})

test('amount differences respect tolerance and carry signed deltas', () => {
  const within = reconcile({
    invoices: [invoice],
    filings: [{ ...filing, amount: 100.005 }],
    ledger: [ledger],
  })
  assert.equal(within.amountDiffs.length, 0)
  assert.equal(within.summary.ok, true)

  const outside = reconcile({
    invoices: [invoice],
    filings: [{ ...filing, amount: 100.5 }],
    ledger: [{ ...ledger, amount: 99.5 }],
  })
  assert.equal(outside.amountDiffs.length, 1)
  assert.equal(outside.amountDiffs[0].deltaFiling, 0.5)
  assert.equal(outside.amountDiffs[0].deltaLedger, -0.5)
  assert.equal(outside.summary.ok, false)
})

test('tax differences are reported separately from amount differences', () => {
  const result = reconcile({
    invoices: [invoice],
    filings: [{ ...filing, tax: 7 }],
    ledger: [{ ...ledger, amount: 101 }],
  })
  assert.equal(result.amountDiffs.length, 1)
  assert.equal(result.taxDiffs.length, 1)
  assert.equal(result.taxDiffs[0].deltaFiling, 1)
  assert.equal(result.taxDiffs[0].deltaLedger, 0)
})

test('malformed input is counted instead of thrown', () => {
  const result = reconcile({
    invoices: [null, { no: '   ' }, { no: 'A', amount: '100', tax: '6' }, { no: 'A', amount: 1 }],
    filings: 'not-an-array',
    ledger: [{ no: 'A', amount: 'oops', tax: 6 }],
  })
  assert.equal(result.summary.invoices, 1)
  assert.equal(result.summary.invalidInvoices, 2)
  assert.equal(result.summary.duplicateInvoices, 1)
  assert.equal(result.summary.filings, 0)
  assert.equal(result.amountDiffs.length, 1)
  assert.equal(result.amountDiffs[0].deltaLedger, null)
  assert.equal(result.summary.ok, false)
})

test('duplicate invoice numbers keep the first record', () => {
  const result = reconcile({
    invoices: [invoice, { ...invoice, amount: 999 }],
    filings: [filing],
    ledger: [ledger],
  })
  assert.equal(result.matched[0].amount, 100)
  assert.equal(result.summary.duplicateInvoices, 1)
})

test('CSV output has a header, typed rows, and escaped fields', () => {
  const result = reconcile({
    invoices: [{ ...invoice, no: 'INV,"1"' }],
    filings: [],
    ledger: [],
  })
  const csv = toCsv(result)
  const lines = csv.trim().split('\n')
  assert.match(lines[0], /^type,no,date,amount,tax,/)
  assert.equal(lines.length, 3)
  assert.match(csv, /"INV,""1"""/)
  assert.match(csv, /missing_in_filing/)
  assert.match(csv, /missing_in_ledger/)
  assert.ok(csv.endsWith('\n'))
})

test('an absent input reconciles to an empty, ok result', () => {
  const result = reconcile(null)
  assert.deepEqual(result.matched, [])
  assert.deepEqual(result.missingInFiling, [])
  assert.equal(result.summary.invoices, 0)
  assert.equal(result.summary.ok, true)
  assert.equal(toCsv(result).trim().split('\n').length, 1)
})
