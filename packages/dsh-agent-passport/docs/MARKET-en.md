# dsh-agent-passport Market Detail (English)

## What It Solves
Maintain per-agent identity records with scopes, wildcard tool allowlists (`*`, `db_*`), and expiry dates in multi-agent workspaces, logging every authorization check to JSONL.

## Core Tools
- `identity_bind`: register or update an agent's scopes, tool allowlist, and expiry.
- `identity_check`: evaluate a tool call (`allow` / `deny` / `expired`) and append an audit entry.
- `identity_list`: inspect all registered agents and status summaries.

## Security & Scope
Pure Host-only; persists to `.dsh-identity/registry.json` and `.dsh-identity/audit.jsonl` with explicit `fs:read` and `fs:write`. Advisory check only—no encryption/signing and trusts the local clock.
