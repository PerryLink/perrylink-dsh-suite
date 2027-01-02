# dsh-compliance-evidence Marketplace Details (English)

## What It Solves
Organizes local `*.jsonl` audit logs against SOC 2, ISO 27001, and MLPS controls into a SHA-256 hashed evidence pack and highlights control coverage gaps before an audit.

## Core Tools
- `evidence_collect`: Scans `evidenceDir` for `*.jsonl`, maps records to 8 starter controls or a custom `controlsPath`, and returns `items` (per-record SHA-256), pack `sha256`, `gaps`, and `markdown` (writes to disk only when `outputPath` is given).
- `evidence_gaps`: Reads an evidence pack and reports covered, partial, and missing controls.

## Security & Boundaries
Host-only with zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`. Local evidence organizer only — not a certification or audit opinion; no digital signing, TSA timestamps, or retention enforcement.
