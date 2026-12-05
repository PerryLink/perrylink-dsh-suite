# Fraud scan — detail

`dsh-fraud` is a rule-based pre-audit scan. It deliberately stays deterministic: the same ledger and rules produce the same findings, score, and ordering, so results can be reviewed and cited.

## Implemented

- Rule normalization with safe defaults and validation (unknown fields become warnings; wrong types/ranges become field-level errors).
- Duplicate invoices by `invoiceId` or by vendor + amount + date.
- Rounded integer amounts above `roundMinAmount`.
- Weekend detection in UTC and exact-date holiday matching.
- Split-payment detection: same vendor/employee, sliding day window, each payment below threshold, aggregate at or above it.
- Vendor/employee name match after lowercasing and stripping non-alphanumerics.
- Over-threshold amounts, disableable with `overThreshold: 0`.
- Severity-weighted 0–100 score, per-code counts, scanned/skipped/flagged counts.
- `fraud_scan` and `fraud_rules` Host tools; rules load from inline object, explicit path, or `.dsh-fraud/rules.json`.

## Not implemented

- No invoice-to-PO/receipt matching, bank reconciliation, or document/OCR reading.
- No Benford's law, clustering, anomaly scoring, or machine learning.
- No multi-currency or exchange-rate handling.
- No entity master data, vendor/employee registry, or historical baselines.
- No persistence, database, UI, or automatic escalation.

## Files

- `lib/logic.js` — pure scan logic (`scanFraud`, `normalizeRules`, `validateRules`, `normalizeTransactions`) and score weights.
- `test/logic.test.js` — 12 `node:test` cases.
- `index.js` — registers `fraud_scan` and `fraud_rules` via `defineTool`; handles default rules path.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
