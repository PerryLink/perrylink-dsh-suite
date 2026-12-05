# Forget policy — detail

`dsh-forget` turns a retention policy into an explicit, reviewable plan, then optionally writes the transformed records. The split between `planForget` and `applyPlan` keeps the destructive step small and testable.

## Implemented

- Ordered rules with `match.type` (string or array) and `match.olderThanDays`, plus `delete` / `redact` / `keep` actions.
- First-match-wins evaluation; unmatched records are kept.
- `planForget` returns `toDelete`, `toRedact`, `keep`, counts, malformed count, and per-record `ageDays` (-1 when unknown).
- `applyPlan` returns a new array; entries may be addressed by index or id, and delete wins over redact.
- Redaction preserves metadata and replaces all other fields with `[REDACTED]`, adding `redacted: true` and `redactedFields`.
- Records parsing for JSON arrays, `{ records: [...] }`, single objects, and JSONL with per-line error tolerance.
- Tools `forget_plan` and `forget_apply`; applying is a dry run unless `dryRun: false`.

## Not implemented

- No physical/secure erasure, backup purge, or snapshot handling.
- No automatic in-place overwrite of the source records file.
- No rule scheduling or background job; each call is explicit.
- No UI.
- No encryption or key management for redacted fields.

## Files

- `lib/logic.js` — pure planning, matching, redaction, and parsing logic; covered by tests.
- `index.js` — Host plugin registration with `defineTool`.
- `.dsh-forget/rules.json` — default policy path.
- `.dsh-forget/records.json` — default input path.
- `.dsh-forget/records.applied.json` — default applied output path.
