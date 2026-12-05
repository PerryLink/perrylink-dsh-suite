# 8D / CAPA — detail

`dsh-8d` checks the eight disciplines of an 8D/CAPA report with plain keyword and length rules. It is designed for a fast pre-review before a quality engineer reads the report.

## Implemented

- Input normalisation from `{ d1..d8 }`, `{ steps: {...} }`, an array of step objects, or plain text with `D1`–`D8` headings.
- Flattening of nested objects and arrays into searchable text.
- Key-element checks for all eight disciplines (team, problem, containment, root cause, permanent action, validation, prevention, recognition).
- Missing-step, missing-element, and too-brief findings with severity.
- Per-step status (`pass`, `partial`, `missing`), severity counts, weighted 0–100 score, and `ready` flag.
- Markdown template generator and step guide.
- `eightd_check` and `eightd_template` Host tools.

## Not implemented

- No semantic or LLM judgment of root-cause quality.
- No attachment, image, spreadsheet, or PDF parsing.
- No customer-specific 8D form validation.
- No state, history, or approval workflow.
- No UI.

## Files

- `lib/logic.js` — pure normalisation, parsing, checking, and template logic.
- `test/logic.test.js` — 9 `node:test` cases.
- `index.js` — registers `eightd_check` and `eightd_template` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
- `icon.svg` — 64×64 plugin icon.
