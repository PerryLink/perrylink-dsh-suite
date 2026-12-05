# Clinical pathway — detail

`dsh-clinical-pathway` keeps pathway definitions as plain JSON and implements the comparison as pure functions. It is built for pre-review and quality reporting, not for live clinical decision support.

## Implemented

- Pathway normalization: drops invalid/duplicate step ids, accepts numeric strings for `expectedDays`, defaults `required` to true.
- Actual-event normalization: keeps events with a step id, accepts a non-numeric day as unknown, trims optional reasons.
- `checkPathway`: completed steps, missing required, missing optional, unexpected steps, chronological order issues, late steps, completion rate, and an `ok` flag.
- `variance`: per-step expected/actual/deviation, tolerance-aware `delayed`/`early`/`on-time` status, reason requirement, reason placeholder, unexplained count, signed deviation total, positive delay total, missing and unexpected steps.
- `pathway_check` and `pathway_variance` Host tools with inline or file-path input.

## Not implemented

- No EMR/EHR integration, HL7/FHIR import, or live event feed.
- No branching, conditional, looping, or multi-pathway support.
- No calendar/shift/timezone modeling; days are integers supplied by the caller.
- No reason classification or suggested cause.
- No persistence, database, or UI.

## Files

- `lib/logic.js` — pure pathway logic (`checkPathway`, `variance`, `normalizePathway`, `normalizeActual`).
- `test/logic.test.js` — 10 `node:test` cases.
- `index.js` — registers `pathway_check` and `pathway_variance` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
