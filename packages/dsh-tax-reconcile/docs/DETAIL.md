# Tax reconciliation — detail

`dsh-tax-reconcile` compares three record sets by invoice number and returns a reviewable difference report. It is deterministic and local: no network access, no tax-rate tables, and no document parsing.

## Implemented

- Normalization of `{ no, date, amount, tax }` records, with malformed rows counted rather than thrown.
- Invoice-driven matching against filings and the ledger.
- `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, `taxDiffs`.
- Configurable amount/tax tolerance (default `0.01`), signed deltas, orphan and duplicate counts.
- JSON and CSV output; CSV escaping for commas, quotes, and newlines.

## Not implemented

- No matching by date, amount, or fuzzy invoice number.
- No individual rows for orphans in filings/ledger (only counts).
- No currency conversion, tax-rate validation, or accounting-standard rules.
- No PDF, spreadsheet, or ERP import; inputs are JSON arrays.
- No persistence or audit log.

## Files

- `lib/logic.js` — pure `reconcile` and `toCsv`; covered by tests.
- `index.js` — Host plugin with `tax_reconcile` using `defineTool`.
- `test/logic.test.js` — `node:test` cases for matching, gaps, diffs, malformed input, duplicates, and CSV.
- `.dsh-tax/*.json` — default input paths.
