# Audit workpaper — detail

`dsh-audit-workpaper` keeps audit fieldwork structured enough to review. One workpaper is one JSON object; checks are deterministic and the export is human-readable.

## Implemented

- `createWorkpaper(input, now)` — normalization with aliases, generated id, createdAt, boolean material flag, numeric amount coercion, and evidence-id de-duplication.
- `checkWorkpaper(input)` — completeness (id, period, accounts, samples, evidence, conclusions), cross-index (sample → account, sample → evidence, unique ids), and sample coverage (material flag, materiality threshold, or all accounts).
- `exportWorkpaper(input, format)` — full Markdown report or CSV coverage table with proper quoting.
- `workpaper_create`, `workpaper_check`, `workpaper_export` Host tools with a configurable store path.
- Overwrite protection on create.

## Not implemented

- No document parsing or evidence verification.
- No statistical sampling methods, currency handling, or materiality calculation.
- No multi-user locking, version history, or signing.
- No UI.

## Files

- `lib/logic.js` — pure workpaper logic, covered by tests.
- `index.js` — DSH Host plugin registration and JSON store adapter.
- `test/logic.test.js` — node:test coverage.
- `.dsh-audit-wp/workpapers.json` — default state path.
- `.dsh-audit-wp/exports/` — default export directory.
