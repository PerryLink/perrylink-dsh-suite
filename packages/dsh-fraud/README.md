# dsh-fraud

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A deterministic rule scan over a transaction ledger. It looks for the classic red flags — duplicate invoices, suspiciously round amounts, weekend/holiday payments, split payments just under an approval threshold, a vendor whose name matches an employee, and amounts above a review threshold — then returns findings plus a 0–100 risk score.

## Tools

- `fraud_scan` — scan `txns` / `txnsPath` with optional `rules` / `rulesPath`. Returns `findings`, `score`, `summary`, and the rules source actually used.
- `fraud_rules` — `action: "list"` (default) shows the effective rules; `action: "validate"` checks a rules object and returns field-level `errors` and `warnings`.

## Transaction format

```json
{
  "id": "T-001",
  "amount": 1234.56,
  "date": "2026-12-07",
  "vendor": "Acme Ltd",
  "employee": "Alice",
  "type": "invoice"
}
```

`date` is a `YYYY-MM-DD` calendar day (an ISO date-time is also accepted; only the day is used). An optional `invoiceId` (or `invoice`) makes duplicate detection exact by invoice number across dates and vendors. Rows with no numeric `amount` are skipped and counted in `summary.skipped`.

## Rules format

```json
{
  "roundAmount": true,
  "roundMinAmount": 1000,
  "overThreshold": 10000,
  "weekends": true,
  "holidays": ["2026-12-08"],
  "splitWindowDays": 3,
  "splitThreshold": 10000,
  "splitMinCount": 2,
  "vendorEmployeeMatch": true
}
```

| Rule | Detector |
|---|---|
| Duplicate invoice | same `invoiceId`, or same vendor + amount + date |
| Round amount | integer amount at or above `roundMinAmount` |
| Weekend / holiday | Saturday/Sunday, or a date in `holidays` (exact `YYYY-MM-DD`) |
| Split transaction | at least `splitMinCount` payments to the same vendor/employee within `splitWindowDays`, each below `splitThreshold` but totalling at least it |
| Vendor = employee | vendor and employee names equal after lowercasing and removing non-alphanumerics |
| Over threshold | absolute amount greater than `overThreshold` |

`overThreshold: 0` disables the threshold detector. `roundAmount: false` and `weekends: false` disable those detectors; `vendorEmployeeMatch: false` disables the name match. The scan never mutates the ledger.

## Score

Each finding adds a severity weight — high `15`, medium `8`, low `3`, critical `30`, info `0` — capped at `100`. The score is a triage aid, not a probability.

## State files

The plugin writes no state. If `rulesPath` is omitted, `fraud_scan` and `fraud_rules` read `.dsh-fraud/rules.json` relative to the current working directory when that file exists; otherwise they use the built-in defaults. Nothing is created or modified.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-fraud
```

## Limitation

Rules are heuristics, not evidence. Weekend work, round-number contracts, split deliveries and legitimate owner-vendor relationships all occur in honest ledgers, so findings require human review. The scan does not reconcile invoices to purchase orders or receipts, does not read document content, does not learn from history, and does not detect collusion that avoids these patterns. The score is not a fraud probability and must not be used as the sole basis for payment, disciplinary, or legal action.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
