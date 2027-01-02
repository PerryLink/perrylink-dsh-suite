# dsh-contract-obligation Marketplace Details (English)

## What It Solves
Scans contract text for obligation and deadline clauses, infers the responsible party and `dueAt` date, and maintains a local JSON ledger to query upcoming and overdue items.

## Core Tools
- `obligation_extract`: Read-only scanner for `text` or `textPath`, returning `party`, `obligation`, `deadline`, `clause`, and 1-based `line`.
- `obligation_ledger`: Supports `add` (deduplicated), `list`, and `due` (sorted by `daysLeft`, including overdue items) using `.dsh-contract/ledger.json` by default.

## Security & Boundaries
Host-only with zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`. Regex-based with no PDF/DOCX/OCR or reminder scheduling — verify against signed contracts; not legal advice.
