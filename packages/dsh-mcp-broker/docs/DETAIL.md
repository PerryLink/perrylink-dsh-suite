# MCP lease broker — detail

`dsh-mcp-broker` keeps a small local ledger of short-lived MCP credential leases and answers whether a lease is usable for a server and set of scopes.

## What is implemented

- `issueLease(broker, request, now)` appends an active lease with a generated or caller-supplied id, deduplicated scopes, TTL defaulting to 900 seconds, and ISO timestamps.
- `revokeLease(broker, idOrRequest)` flips status to `revoked`; a second revoke returns `ok: true, changed: false`.
- `listLeases(broker, filter, now)` derives effective status, supports `server`, `status`, and `includeExpired` filters, sorts newest first, and returns active/revoked/expired counts.
- `validateLease(broker, request, now)` checks existence, revoked status, expiry, optional server match, and every requested scope; wildcard `*` covers all scopes.
- `normalizeBroker` tolerates malformed ledgers, skips non-object entries, and fails closed on unknown stored statuses.
- Tools `mcp_broker_issue`, `mcp_broker_revoke`, and `mcp_broker_list` persist to `.dsh-mcp/leases.json` by default.

## What is not implemented

- **No connection to Vault, 1Password, or any real secret manager**, and no credential issuance or retrieval.
- No OAuth token exchange, MCP handshake, or per-request enforcement.
- No signing, hash chain, or tamper evidence on the ledger.
- No background expiry job: status is computed when the ledger is read.
- No UI.

## Files

- `lib/logic.js` — pure ledger issue/revoke/list/validate functions.
- `index.js` — the three Host tools using `defineTool`.
- `test/logic.test.js` — fixed-clock unit tests, including expiry and scope edges.
- `.dsh-mcp/leases.json` — default ledger created on first write.
