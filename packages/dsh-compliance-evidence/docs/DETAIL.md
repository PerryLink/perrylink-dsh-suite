# Compliance evidence — detail

`dsh-compliance-evidence` converts machine-readable audit records into a reviewable evidence pack and shows which controls still lack evidence.

## Implemented

- Eight starter controls: three SOC 2, three ISO 27001, two MLPS (等保 2.0).
- Control normalization from a bare array or `{ controls: [] }`.
- Record mapping by `type`, `action`, `evidenceType`, `category`, or `types`, with case/separator normalization.
- One evidence item per matching control/evidence-type pair, with source record SHA-256.
- Deterministic pack digest over the item list.
- Gap analysis: covered, partial (some required evidence types present), and missing.
- Markdown report with counts, digest, an evidence table, and a gap table.
- Optional JSON pack output and re-reading it with `evidence_gaps`.

## Not implemented

- No evidence collection agent, log ingestion, or database connector.
- No digital signature, timestamp authority, or external attestation.
- No control versioning, ownership, or review workflow.
- No PDF/Office/zip packaging (the JSON and Markdown are the deliverables).
- Coverage is presence-based, not sampling- or quality-based; the built-in controls are illustrative.

## Files

- `lib/logic.js` — pure controls, mapping, hashing, gaps, and Markdown logic.
- `index.js` — DSH Host plugin registration with `defineTool`.
- `README.md` — usage and limitations.
- `.dsh-compliance-evidence/controls.json` — suggested custom controls path.
