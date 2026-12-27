# @perrylink/dsh-agent-identity

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

> **Naming isolation & migration notice:** To avoid npm/ecosystem bare-name collisions with third-party identity plugins, this package is scoped as `@perrylink/dsh-agent-identity`. The Cordis plugin row keeps `id: dsh-agent-identity` for configuration compatibility during the dual-alias migration window (>=2 minor releases and >=90 days).

A per-agent identity registry with scopes, tool allowlists, expiry, and an authorization audit log. Each agent gets one registry entry; every `identity_check` decision is appended as JSONL.

## Tools

- `identity_bind` — create or update one agent (`agentId`, `identity`, `scopes`, `tools`, `expiresAt`) and write the registry.
- `identity_check` — check `agentId` against an optional `tool` and `scope`, returning `allow`, `deny`, or `expired` with a reason, and append the decision to `.dsh-identity/audit.jsonl`.
- `identity_list` — list agents sorted by id with their scopes, tools, expiry, and `expired` flag.

## Registry format

```json
{
  "agents": {
    "reviewer": {
      "identity": "alice@example.com",
      "scopes": ["repo:read"],
      "tools": ["read", "grep", "db_*"],
      "expiresAt": "2027-01-01T00:00:00.000Z"
    }
  }
}
```

`tools` and `scopes` support exact values, `*`, and prefix/suffix wildcards such as `db_*`. An omitted field keeps its previous value on rebind. A missing expiry means no expiry; an unparseable stored expiry is treated as expired.

## Audit record

```json
{ "ts": "2026-12-05T10:00:00.000Z", "agentId": "reviewer", "tool": "read", "scope": "repo:read", "decision": "allow", "allowed": true, "reason": "allowed", "expiresAt": "2027-01-01T00:00:00.000Z" }
```

## State files

- `.dsh-identity/registry.json` — registry written by `identity_bind` and read by the other tools.
- `.dsh-identity/audit.jsonl` — append-only check log written by `identity_check`.

Both paths are parameters; nothing outside them is touched.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-agent-identity
```

## Limitation

This is an advisory policy registry, not an enforcement boundary: a tool that does not call `identity_check` is not blocked. The registry is a local JSON file with no encryption, signing, secret storage, or multi-user access control, and the audit log is append-only JSONL without hash chaining (see `dsh-audit-stream`). Identities are labels, not authenticated credentials. Clock-based expiry trusts the local clock.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
