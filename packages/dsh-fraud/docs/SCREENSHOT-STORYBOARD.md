# dsh-fraud Screenshot Storyboard

1. **Shot 1 — Rule Inspection (`fraud_rules`)**: Show `fraud_rules` with `action: "list"` displaying effective thresholds and `action: "validate"` checking a custom `.dsh-fraud/rules.json`.
2. **Shot 2 — Heuristic Scan (`fraud_scan`)**: Display `fraud_scan` running on a sample transaction batch, flagging duplicate invoices, split payments, and weekend entries.
3. **Shot 3 — Triage Summary**: Highlight the 0–100 weighted `score`, per-detector `findings`, and `summary.skipped` count for non-numeric rows.
