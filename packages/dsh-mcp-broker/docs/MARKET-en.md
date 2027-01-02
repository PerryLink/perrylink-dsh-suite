# dsh-mcp-broker Market Overview (EN)

## Positioning

An advisory local MCP lease ledger (`.dsh-mcp/leases.json`) for issuing TTL-bounded scoped leases, listing effective states, and revoking leases idempotently in DSH.

## Key Workflows

- **Scoped Lease Issuance**: `mcp_broker_issue` records `{ server, scopes, ttlSeconds?, id? }` (default `900s`, clamped `1–86400s`, deduplicated scopes, `*` wildcard).
- **Fail-Closed Status Inventory**: `mcp_broker_list` computes effective `active | revoked | expired` counts with `server`/`status` filters (invalid `expiresAt` → `expired`, unknown status → `revoked`).
- **Idempotent Revocation & Helper**: `mcp_broker_revoke` revokes idempotently; `lib/logic.js` also exports pure `validateLease`.

## Explicit Boundaries

- Advisory local lease ledger only; no Vault, 1Password, or secret-manager integration and no credential/token storage.
- No cryptographic signatures, tamper evidence, central revocation, or MCP traffic enforcement.
