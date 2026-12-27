# dsh-mcp-broker

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local MCP credential-lease ledger. It records which server a short-lived lease is for, which scopes it covers, when it was issued, and when it expires; it can list effective status and revoke a lease. It is **not** a secret manager, Vault client, 1Password client, or credential issuer.

## Tools

- `mcp_broker_issue` — append a lease for `{ server, scopes, ttlSeconds?, id? }` to the ledger and return it.
- `mcp_broker_revoke` — mark a lease `revoked`; revoking twice is idempotent.
- `mcp_broker_list` — list leases with effective `active | revoked | expired` status, optional `server`/`status` filters, and counts.

The pure `validateLease(broker, { id, server?, scopes? })` function checks existence, revocation, expiry, server match, and scope coverage. It is exported from `lib/logic.js` for callers and tests; this release does not register a separate validation tool.

## State files

Default ledger path: `.dsh-mcp/leases.json`.

```json
{
  "leases": [
    {
      "id": "lease-1",
      "server": "github",
      "scopes": ["repo:read", "repo:write"],
      "issuedAt": "2026-12-05T00:00:00.000Z",
      "expiresAt": "2026-12-05T00:15:00.000Z",
      "status": "active"
    }
  ]
}
```

Defaults and rules: TTL is 900 seconds, clamped to 1–86400. Expiry is derived from `expiresAt` at read time; an unparseable or missing `expiresAt` is treated as expired. Scopes are deduplicated; a lease with scope `*` covers any requested scope. An unknown stored `status` is treated as `revoked` (fail closed).

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-mcp-broker
```

## Limitation

**Local lease ledger only — no real Vault, 1Password, or other secret-manager connection.** No credential, token, or secret is created, stored, retrieved, or validated by this plugin. The ledger contains only the metadata fields shown above; it is advisory bookkeeping that a caller or wrapper may consult. There is no cryptographic signature, no tamper evidence, no central revocation, and no enforcement on MCP traffic. Anyone who can write `leases.json` can forge or delete entries.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
