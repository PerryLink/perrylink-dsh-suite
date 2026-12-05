# Grant check — detail

`dsh-grant-check` turns a grant pre-submission checklist into JSON data. The engine is shared for section, regex, and budget-sum rules; adding a funder means adding a checklist, not code.

## Implemented

- Checklist normalization with safe defaults (unknown type becomes `section`, unknown severity becomes `medium`, bad numbers are dropped).
- Section rules: heading detection with Markdown/numbering prefixes, alias matching, inline-heading text, optional `minChars` body check.
- Regex rules: `required` and `forbidden`, line numbers and excerpts, invalid patterns reported as `rule-error` instead of throwing.
- Budget `sumRule`: line items vs stated total, tolerance, numeric-string amounts, configurable item/total paths and amount keys, `no-data`/`missing-items`/`missing-total`/`invalid-items` statuses.
- Per-rule summary: passed / failed / skipped, severity counts, score over verifiable rules.
- Built-in `checklists/nsfc.json` with eight example items (sections, ethics, timeline, signatures, budget sum).
- `grant_check` Host tool with inline text/data and file-path alternatives.

## Not implemented

- No PDF/DOCX/OCR extraction; pre-convert to text.
- No semantic scoring, plagiarism check, or reference validation.
- No official NSFC rule set and no funder-specific form validation.
- No UI.
- No state: checks do not persist results.

## Files

- `lib/logic.js` — pure checklist logic (`normalizeChecklist`, `checkGrant`, `sumRule`, `getPath`).
- `test/logic.test.js` — 8 `node:test` cases.
- `checklists/nsfc.json` — built-in eight-item example checklist.
- `index.js` — registers `grant_check` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
