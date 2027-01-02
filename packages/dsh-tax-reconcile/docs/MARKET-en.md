# dsh-tax-reconcile Market Listing (English)

## One-Line Positioning
A read-only three-way tax reconciliation plugin for DSH that compares structured invoice, filing, and ledger records by invoice number (`no`) to surface missing entries and signed amount/tax deltas.

## Target Users & Use Cases
- Finance and audit reviewers performing pre-close checks across invoice registers, tax filings, and general ledgers.
- Local automation pipelines that need deterministic JSON/CSV reconciliation without mutating any source files.
- Teams flagging orphan filings/ledger rows, duplicate invoice numbers, and malformed entries before sign-off.

## Key Highlights
1. **Flexible Input & Output**: `tax_reconcile` accepts inline arrays or file paths and returns either `json` or `csv`.
2. **Clear Discrepancy Breakdown**: Reports `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, and `taxDiffs` (signed deltas with default tolerance `0.01`).
3. **Read-Only & Transparent Scope**: Never writes to disk; matches strictly by `no` on plain numbers and serves strictly as a review aid, not tax advice.

## Listing Metadata Check
- Package: `dsh-tax-reconcile` (`0.1.2`, Apache-2.0)
- Permissions: `tools:register`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
