# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A read-only three-way tax reconciliation plugin for DSH (DeepSeek Shell) that matches structured invoice, tax filing, and general ledger records by invoice number (`no`) to surface missing entries and amount or tax discrepancies.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **Three-Way Reconciliation (`tax_reconcile`)**: Accepts inline `invoices`, `filings`, and `ledger` arrays or file paths (`invoicesPath`, `filingsPath`, `ledgerPath`), supporting `format: "json" | "csv"`.
- **Discrepancy Reporting**: Reads `{ no, date, amount, tax }` records, matches by `no` against the invoice set, and reports `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs`, and `taxDiffs` (signed deltas with default tolerance `0.01`).
- **Orphan & Data-Quality Counts**: Counts `orphanFilings`, `orphanLedger`, invalid records, and duplicate invoice numbers for fast source-data triage.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Permissions: `tools:register`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

You can also pass inline arrays for ad-hoc checks or choose `format: "csv"` to generate tabular output for review.

## Inputs & Boundaries

- **Read-Only Defaults**: Reads `.dsh-tax/invoices.json`, `.dsh-tax/filings.json`, and `.dsh-tax/ledger.json` by default (accepting a bare array or an object with the matching key or `records`; missing files are treated as empty arrays) and writes nothing to disk.
- **Boundaries**: Matches strictly by `no` (dates are carried through without comparison); invoices serve as the reference set so orphans are counted only rather than returned individually; duplicate invoice numbers keep the first record; operates on plain numbers with no currency conversion, rounding policy, tax-rate calculation, or PDF/Office import; intended as a review aid, not tax advice.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0
