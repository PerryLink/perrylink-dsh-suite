/**
 * Pure three-way reconciliation logic for invoices, tax filings, and the
 * ledger. No DSH imports, so `node --test` runs without a Harness install.
 *
 * Records are matched by `no` only. The invoice set is the reference set:
 * every invoice is looked up in the filing and ledger sets. Amounts and taxes
 * are compared with a tolerance (default 0.01).
 */

const DEFAULT_TOLERANCE = 0.01
const CSV_HEADER = [
  'type',
  'no',
  'date',
  'amount',
  'tax',
  'filing_amount',
  'filing_tax',
  'ledger_amount',
  'ledger_tax',
  'delta_filing',
  'delta_ledger',
  'detail',
]

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function round(value, digits = 6) {
  if (value === null || value === undefined) return null
  const factor = 10 ** digits
  return Math.round((value + Number.EPSILON) * factor) / factor
}

function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const no = String(raw.no ?? '').trim()
  if (!no) return null
  return {
    no,
    date: raw.date === undefined || raw.date === null ? '' : String(raw.date),
    amount: toNumber(raw.amount),
    tax: toNumber(raw.tax),
  }
}

function indexRecords(input) {
  const map = new Map()
  let invalid = 0
  let duplicates = 0
  const records = Array.isArray(input) ? input : []
  for (const raw of records) {
    const record = normalizeRecord(raw)
    if (!record) {
      invalid += 1
      continue
    }
    if (map.has(record.no)) {
      duplicates += 1
      continue
    }
    map.set(record.no, record)
  }
  return { map, invalid, duplicates }
}

function baseRow(invoice, filing, ledger) {
  return {
    no: invoice.no,
    date: invoice.date,
    amount: invoice.amount,
    tax: invoice.tax,
    filingAmount: filing ? filing.amount : null,
    filingTax: filing ? filing.tax : null,
    ledgerAmount: ledger ? ledger.amount : null,
    ledgerTax: ledger ? ledger.tax : null,
  }
}

function compareField(invoice, counterpart, field, tolerance) {
  if (!counterpart) return { delta: null, mismatch: false }
  const left = invoice[field]
  const right = counterpart[field]
  if (left === null || right === null) return { delta: null, mismatch: true }
  const delta = round(right - left)
  return { delta, mismatch: Math.abs(delta) > tolerance + 1e-9 }
}

function countOrphans(map, reference) {
  let count = 0
  for (const key of map.keys()) {
    if (!reference.has(key)) count += 1
  }
  return count
}

/**
 * Reconcile three arrays of `{ no, date, amount, tax }`.
 *
 * Returns matched triples, invoices missing from each side, amount and tax
 * differences, and a summary. Malformed records are counted, not thrown.
 */
export function reconcile(input) {
  const source = input && typeof input === 'object' ? input : {}
  const requested = Number(source.tolerance)
  const tolerance = Number.isFinite(requested) && requested >= 0 ? requested : DEFAULT_TOLERANCE

  const invoices = indexRecords(source.invoices)
  const filings = indexRecords(source.filings)
  const ledger = indexRecords(source.ledger)
  const matched = []
  const missingInFiling = []
  const missingInLedger = []
  const amountDiffs = []
  const taxDiffs = []

  for (const invoice of invoices.map.values()) {
    const filing = filings.map.get(invoice.no) ?? null
    const book = ledger.map.get(invoice.no) ?? null

    if (!filing) missingInFiling.push(baseRow(invoice, null, book))
    if (!book) missingInLedger.push(baseRow(invoice, filing, null))
    if (filing && book) matched.push(baseRow(invoice, filing, book))

    const amount = {
      filing: compareField(invoice, filing, 'amount', tolerance),
      ledger: compareField(invoice, book, 'amount', tolerance),
    }
    if (amount.filing.mismatch || amount.ledger.mismatch) {
      amountDiffs.push({
        ...baseRow(invoice, filing, book),
        deltaFiling: amount.filing.delta,
        deltaLedger: amount.ledger.delta,
      })
    }

    const tax = {
      filing: compareField(invoice, filing, 'tax', tolerance),
      ledger: compareField(invoice, book, 'tax', tolerance),
    }
    if (tax.filing.mismatch || tax.ledger.mismatch) {
      taxDiffs.push({
        ...baseRow(invoice, filing, book),
        deltaFiling: tax.filing.delta,
        deltaLedger: tax.ledger.delta,
      })
    }
  }

  const summary = {
    invoices: invoices.map.size,
    filings: filings.map.size,
    ledger: ledger.map.size,
    matched: matched.length,
    missingInFiling: missingInFiling.length,
    missingInLedger: missingInLedger.length,
    amountDiffs: amountDiffs.length,
    taxDiffs: taxDiffs.length,
    orphanFilings: countOrphans(filings.map, invoices.map),
    orphanLedger: countOrphans(ledger.map, invoices.map),
    invalidInvoices: invoices.invalid,
    invalidFilings: filings.invalid,
    invalidLedger: ledger.invalid,
    duplicateInvoices: invoices.duplicates,
    duplicateFilings: filings.duplicates,
    duplicateLedger: ledger.duplicates,
    tolerance,
    ok:
      missingInFiling.length === 0 &&
      missingInLedger.length === 0 &&
      amountDiffs.length === 0 &&
      taxDiffs.length === 0 &&
      countOrphans(filings.map, invoices.map) === 0 &&
      countOrphans(ledger.map, invoices.map) === 0 &&
      invoices.invalid + filings.invalid + ledger.invalid === 0 &&
      invoices.duplicates + filings.duplicates + ledger.duplicates === 0,
  }

  return { matched, missingInFiling, missingInLedger, amountDiffs, taxDiffs, summary }
}

function escapeCsv(value) {
  if (value === null || value === undefined) return ''
  const text = String(value)
  if (!/[",\r\n]/.test(text)) return text
  return `"${text.replaceAll('"', '""')}"`
}

function csvRow(fields) {
  return fields.map((value) => escapeCsv(value)).join(',')
}

/**
 * Render a reconciliation result as CSV. One row per matched record, missing
 * record, amount difference, and tax difference.
 */
export function toCsv(result) {
  const source = result && typeof result === 'object' ? result : {}
  const lines = [csvRow(CSV_HEADER)]

  const push = (type, entry, deltaFiling, deltaLedger, detail) => {
    lines.push(csvRow([
      type,
      entry?.no,
      entry?.date,
      entry?.amount,
      entry?.tax,
      entry?.filingAmount,
      entry?.filingTax,
      entry?.ledgerAmount,
      entry?.ledgerTax,
      deltaFiling,
      deltaLedger,
      detail,
    ]))
  }

  const matched = Array.isArray(source.matched) ? source.matched : []
  const missingInFiling = Array.isArray(source.missingInFiling) ? source.missingInFiling : []
  const missingInLedger = Array.isArray(source.missingInLedger) ? source.missingInLedger : []
  const amountDiffs = Array.isArray(source.amountDiffs) ? source.amountDiffs : []
  const taxDiffs = Array.isArray(source.taxDiffs) ? source.taxDiffs : []

  for (const entry of matched) {
    push('matched', entry, null, null, 'matched in invoices, filing, and ledger')
  }
  for (const entry of missingInFiling) {
    push('missing_in_filing', entry, null, null, 'invoice not found in filing')
  }
  for (const entry of missingInLedger) {
    push('missing_in_ledger', entry, null, null, 'invoice not found in ledger')
  }
  for (const entry of amountDiffs) {
    push('amount_diff', entry, entry?.deltaFiling, entry?.deltaLedger, 'amount differs from invoice')
  }
  for (const entry of taxDiffs) {
    push('tax_diff', entry, entry?.deltaFiling, entry?.deltaLedger, 'tax differs from invoice')
  }

  return `${lines.join('\n')}\n`
}
