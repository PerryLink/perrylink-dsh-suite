# @perrylink/dsh-mcp-gateway

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

> **Naming isolation & migration notice:** To avoid bare-name collisions with third-party `dsh-mcp-gateway` packages, this plugin is scoped as `@perrylink/dsh-mcp-gateway` while keeping `id: dsh-mcp-gateway` in `cordis.patch.yml` during the dual-alias migration window (>=2 minor releases and >=90 days).

An MCP server registry that answers one question before a tool call: **is this server/tool pair allowed, denied, or does a human need to confirm?** Every decision is appended to a local JSONL audit.

## What it does

- Stores MCP servers with `transport` (`stdio` or `http`), connection details, declared `tools`, `allow`/`deny` glob patterns, and a `risk` level.
- Checks one `{ server, tool }` call and returns `allow | deny | ask` with the matched rule and a reason.
- Appends each decision to `.dsh-mcp/audit.jsonl`.

Policy precedence:

1. An explicit matching `deny` pattern blocks the call.
2. An explicit matching `allow` pattern permits it, even when risk is high.
3. If `tools` is empty, ask (inventory unknown).
4. If the tool is not in `tools`, deny.
5. A declared `low`-risk tool is allowed; `medium`, `high`, and `critical` ask.

`*` matches any run of characters, so `read_*` and `*_file` work.

## Tools

- `mcp_registry` — `action: "list"` reads the registry; `action: "add"` inserts or replaces a server (pass a `server` object or the flat fields).
- `mcp_check` — evaluates `server` and `tool`, writes one audit record, and returns `action`, `matched`, `reason`, and `risk`.

## State files

- `.dsh-mcp/registry.json` — registry (`{ "servers": [ ... ] }`).
- `.dsh-mcp/audit.jsonl` — one JSON decision per line.

Example registry:

```json
{
  "servers": [
    {
      "name": "files",
      "transport": "stdio",
      "command": "mcp-files",
      "tools": ["read_*", "write_file"],
      "allow": ["read_*"],
      "deny": ["write_*"],
      "risk": "low"
    }
  ]
}
```

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-mcp-gateway
```

## Limitation

This is an advisory preflight check, not an MCP proxy: it does not intercept, start, or proxy MCP traffic, and it cannot stop a client that skips `mcp_check`. The audit is append-only JSONL without signatures or hash chaining. The registry is trusted local JSON; no OAuth, secret storage, or remote registry sync is included. Risk levels are labels supplied by the operator, not a vulnerability assessment.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
