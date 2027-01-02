# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Advisory local MCP lease ledger for issuing, revoking, and listing scoped access leases in DSH (version `0.1.2`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any secret manager vendor.

## What It Does

`dsh-mcp-broker` maintains a local lease ledger at `.dsh-mcp/leases.json` and registers three tools (plus exports pure `validateLease(broker, { id, server?, scopes? })` from `lib/logic.js`, not registered as a separate tool):

- `mcp_broker_issue`: Appends a lease `{ server, scopes, ttlSeconds?, id? }`; defaults TTL to `900s` clamped to `1–86400s`, deduplicates scopes, and supports `*` to cover any scope.
- `mcp_broker_revoke`: Marks a lease `revoked` (idempotent).
- `mcp_broker_list`: Lists leases with effective status `active | revoked | expired`, optional `server`/`status` filters, and counts; missing or unparseable `expiresAt` is treated as `expired` and unknown stored status fails closed as `revoked`.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Issue a scoped lease record with `mcp_broker_issue`.
2. Inspect active, expired, and revoked leases with `mcp_broker_list`.
3. Revoke a lease idempotently with `mcp_broker_revoke`.

## Boundaries & Limitations

- Advisory local lease ledger only; does not connect to Vault, 1Password, or any secret manager.
- Does not create or store credentials/tokens, provide cryptographic signatures or tamper evidence, perform central revocation, or enforce MCP traffic.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
