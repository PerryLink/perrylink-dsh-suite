# Clinical trial pre-check — detail

`dsh-clinical-trial` checks the metadata of a trial document set. It is deliberately a pre-check: it reports missing or inconsistent metadata for human review and never claims GCP compliance.

## Implemented

- Six-document GCP/CTMS checklist: protocol, informed consent form, signed consent records, AE log, monitoring plan/visit log, and protocol deviation log.
- Values may be booleans, path/summary strings, or metadata objects; paths are marked as present but unverified.
- Consent checks: explicit `signed: false`, and signed consent without a signing date.
- Approval checks: explicit `approved: false` on protocol or ICF.
- Date logic: invalid dates, future dates on past-event fields, version-before-approval, start-before-end, last-visit-before-next-visit, consent signed before the ICF version date, and overdue monitoring visits.
- AE log: missing term/date, serious events without a reporting date, reporting before occurrence, and future reporting dates.
- Deviation log: `open` count or unclosed `items`.
- `summarizeTrial`: completeness percentage, missing documents, and severity counts.

## Not implemented

- No document-content parsing; files are not opened.
- No signature, IRB/ethics, or source-document verification.
- No CTMS integration, query management, or regulatory submission output.
- No GCP compliance score or certification; `precheckClear` means only that no critical/high checklist findings were produced.

## Files

- `index.js` — Host tools `trial_check`, `trial_summary`.
- `lib/logic.js` — pure `describeDocument`, `checkTrial`, and `summarizeTrial`.
- `lib/util.js` — shared JSON helpers (synced from `_shared/util.js`).
- `test/logic.test.js` — pure-logic tests.
- `locale/en.json`, `locale/zh.json`, `icon.svg`, `README.md`, `cordis.patch.yml`.
