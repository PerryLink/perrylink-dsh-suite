# dsh-tax-reconcile

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Three-way, invoice-number-based reconciliation of invoices, tax filings, and the ledger. It reports what matched, what is missing on each side, amount and tax differences, and a summary; it can also emit CSV for review.

## What it does

- Reads the same `{ no, date, amount, tax }` records from three sources.
- Matches by `no` and reports `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, and `taxDiffs`.
- Compares amounts and taxes with a tolerance (default `0.01`) and returns signed deltas.
- Counts orphan filing/ledger rows, invalid records, and duplicate invoice numbers.
- Exports the whole result as CSV (`format: "csv"`).

## Tools

- `tax_reconcile` — accepts inline arrays (`invoices`, `filings`, `ledger`) or JSON paths (`invoicesPath`, `filingsPath`, `ledgerPath`), plus `format: "json" | "csv"`.

## State files

Defaults, used when no inline array or explicit path is supplied:

- `.dsh-tax/invoices.json`
- `.dsh-tax/filings.json`
- `.dsh-tax/ledger.json`

Each file may be a bare JSON array or an object containing an `invoices` / `filings` / `ledger` array (or `records`). Missing files are treated as empty arrays.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-tax-reconcile
```

## Limitation

Matching is by `no` only; dates are carried through but not compared. The invoice set is the reference set, so rows that exist only in the filing or ledger are counted (`orphanFilings`, `orphanLedger`) but not returned individually. Duplicate numbers keep the first record. Amounts are treated as plain numbers: there is no currency conversion, rounding policy, tax-rate calculation, or PDF/Office import. Results are review aids, not tax advice.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
