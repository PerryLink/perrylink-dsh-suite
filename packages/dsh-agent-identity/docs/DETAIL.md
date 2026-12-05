# Agent identity — detail

`dsh-agent-identity` gives each agent a registry entry (identity label, scopes, allowed tools, expiry) and a callable check that records its decision.

## Implemented

- Registry normalization from plain JSON, with defensive copies.
- `identity_bind`: create or partially update an agent; omitted fields are preserved.
- `identity_check`: allow/deny/expired decisions with reason codes.
- Expiry handling: past and equal-to-now expire; invalid stored expiry fails closed.
- Tool and scope allowlists with exact, `*`, and wildcard (`db_*`) matching.
- `identity_list` sorted output with an `expired` flag.
- Append-only JSONL audit of every check, including denials.

## Not implemented

- No enforcement hook: other tools must call `identity_check` themselves.
- No authentication, secrets, signatures, or encryption at rest.
- No hash-chained audit or remote audit sink (see `dsh-audit-stream`).
- No role hierarchy, delegation, or approval workflow.
- No registry locking for concurrent writers; the last write wins.

## Files

- `lib/logic.js` — pure normalize/bind/check/list/audit-record logic.
- `index.js` — DSH Host plugin registration with `defineTool`.
- `.dsh-identity/registry.json` — default registry path (created on bind).
- `.dsh-identity/audit.jsonl` — default audit path (created on check).
