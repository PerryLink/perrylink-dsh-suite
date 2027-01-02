# dsh-forget Screenshot Storyboard

1. **Shot 1 — Rule & Record Setup**: Display `.dsh-forget/rules.json` (with `keep`, `redact`, and `delete` rules) alongside a sample JSONL input containing mixed record types and ages.
2. **Shot 2 — Read-Only Plan (`forget_plan`)**: Show the structured plan output highlighting per-record `action`, `ageDays`, matched rule IDs, and aggregate counts (`delete` / `redact` / `keep`).
3. **Shot 3 — Safe Apply (`forget_apply`)**: Show `dryRun: false` writing `.dsh-forget/records.applied.json` while leaving `.dsh-forget/records.json` untouched, with `[REDACTED]` fields and `redactedFields` visible.
