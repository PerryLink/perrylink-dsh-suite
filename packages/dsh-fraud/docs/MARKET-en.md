# dsh-fraud Market Overview (English)

## Positioning

A stateless local transaction anomaly heuristics scanner for DSH: run 6 built-in expense/procurement detectors via `fraud_scan` for a 0–100 triage score, and inspect or validate custom rule sets with `fraud_rules`.

## Key Highlights

- **6 Ready-to-Use Detectors**: Duplicate invoice, round amount, weekend/holiday, split transaction, vendor=employee match, and over-threshold detection.
- **Stateless & Zero-Footprint**: Writes no state; reads `.dsh-fraud/rules.json` when present or falls back to built-in defaults, skipping non-numeric `amount` rows into `summary.skipped`.
- **Transparent Triage Score**: Weighted by severity (`critical 30`, `high 15`, `medium 8`, `low 3`, `info 0`, capped at `100`) to prioritize human review.

## Scope & Boundaries

- Suited for local pre-audit triage of expense batches, vendor invoices, and disbursement logs.
- Heuristics only—not proof of fraud and never a sole basis for payment holds, disciplinary action, or legal proceedings.
