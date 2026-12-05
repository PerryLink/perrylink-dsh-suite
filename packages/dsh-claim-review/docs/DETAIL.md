# Claim review — detail

`dsh-claim-review` turns a claim pre-review checklist into deterministic JSON logic. The rules are data, so a payer, hospital, or TPA can adapt the package without editing code.

## Implemented

- Claim normalization: string or object documents, numeric strings for amounts, defensive handling of missing objects.
- Required-document matching against document `type`, `name`, and `code`, case-insensitive.
- Amount checks: missing/non-numeric, below minimum, above maximum (`0` disables the cap).
- Date checks: missing, invalid, service after submission, and submission lag beyond `maxSubmissionLagDays` (UTC calendar days).
- Diagnosis checks: required diagnosis, whitelist matching, case-insensitive regex patterns, and invalid-pattern `rule-error` findings.
- Per-claim severity summary and an `ok` flag driven by critical/high/medium findings.
- Batch summary: total/average amount, amount by type, duplicate ids, missing documents/dates/diagnoses, date range, malformed-entry count.
- `claim_check` and `claim_summary` Host tools with inline or file-path input.

## Not implemented

- No PDF/DOCX/OCR or attachment content reading.
- No semantic diagnosis validation, coding audit, or medical-necessity review.
- No duplicate-claim or fraud detection (see `dsh-fraud`).
- No persistence, database, or UI.
- No editable rules UI; rules are plain JSON.

## Files

- `lib/logic.js` — pure claim logic (`checkClaim`, `summarizeClaims`, `normalizeClaim`, `normalizeRules`, `normalizeDocuments`).
- `test/logic.test.js` — 10 `node:test` cases.
- `index.js` — registers `claim_check` and `claim_summary` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
