# dsh-data-guard Marketplace Details (English)

## What It Solves
Locally scans and redacts phone numbers, emails, ID cards, bank cards, and API keys before text is stored, shared, or passed to another tool.

## Core Tools
- `data_scan`: Scans inline `text` or `textPath` and reports `{ type, severity, start, end, match }`, counts by type/severity, and highest severity.
- `data_redact`: Replaces findings with `[REDACTED:TYPE]` and returns replacement counts; optionally reads custom rules from `.dsh-dataguard/rules.json`.

## Security & Boundaries
Host-only, stateless read-only, writes no files, zero outbound network calls; declares `tools:register` only. Heuristic regex guard — no checksum/Luhn checks or automatic interception.
