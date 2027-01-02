# dsh-data-repro Marketplace Details (English)

## What It Solves
Pins data and code inputs to a SHA-256 hashed manifest before publishing a notebook or report, then checks for missing, changed, or extra files.

## Core Tools
- `repro_pack`: Scans `dir` (or an explicit `files` list), writes `.dsh-repro/manifest.json` with per-file SHA-256 hashes, `env`, and `commands`, and optionally emits a Markdown report.
- `repro_check`: Compares a manifest against the current directory and returns `missing`, `changed`, `extra`, and a strict `ok` boolean.

## Security & Boundaries
Host-only with zero outbound network calls and never executes commands; declares `tools:register`, `fs:read`, and `fs:write`. Input-integrity tool only — does not capture OS packages, containers, DB snapshots, or random seeds.
