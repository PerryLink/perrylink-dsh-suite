# Privacy — detail

`dsh-pia-review` turns a described processing plan into a reviewable list of privacy gaps. The rules are plain data and pure functions, so the same logic can be reused by a CLI or a batch review.

## Implemented

- Input normalisation for `dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`, and an optional `dpia` flag.
- Sensitive-data detection across biometric, religion, specific identity, health, financial account, location, and under-14 categories.
- Consent levels (`none`, `implied`, `explicit`, `written`, `unknown`) with separate-consent handling.
- Cross-border destination and mechanism checks (SCC, security assessment, certification, adequacy).
- Retention checks (missing, over five years, over ten years).
- Third-party DPA checks and DPIA trigger/record checks.
- Severity-ordered findings, conditional missing controls, deduplicated recommendations, and a 0–100 heuristic score.
- `privacy_assess` and `privacy_checklist` Host tools.

## Not implemented

- No legal advice, jurisdiction selection, or article-level applicability analysis.
- No document parsing; supply a JSON plan or a path to one.
- No verification of consent records, contracts, security controls, or deletion evidence.
- No state, audit trail, or DPIA document generation.
- No UI.

## Files

- `lib/logic.js` — pure normalisation, assessment, and checklist logic.
- `test/logic.test.js` — 9 `node:test` cases.
- `index.js` — registers `privacy_assess` and `privacy_checklist` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
- `icon.svg` — 64×64 plugin icon.
