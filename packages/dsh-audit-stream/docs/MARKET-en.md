# dsh-audit-stream Market Detail (English)

## What It Solves
Maintain a local append-only SHA-256 hash-chained audit stream for agent workflows, verify chain integrity offline, and export to JSONL or simple CEF for downstream log ingestion.

## Core Tools
- `audit_append`: append a hash-chained event linked to `prevHash`.
- `audit_tail`: read the latest N records and verify hash-chain integrity.
- `audit_export`: export records as JSONL or simple CEF.

## Security & Scope
Pure Host-only, writing to `.dsh-audit/stream.jsonl` with explicit `fs:read` and `fs:write`. Tamper-evident rather than tamper-proof—no signing, remote anchoring, or file locking.
