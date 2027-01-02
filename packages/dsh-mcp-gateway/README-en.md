# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Advisory local MCP server registry, preflight allow/deny/ask checker, and JSONL audit logger for DSH (version `0.1.1`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any MCP proxy vendor.

## What It Does

`dsh-mcp-gateway` manages `.dsh-mcp/registry.json` and `.dsh-mcp/audit.jsonl` and registers two tools:

- `mcp_registry`: `action: "list"` reads the registry; `action: "add"` inserts or replaces a server with `transport` (`stdio`/`http`), connection details, declared `tools`, `allow`/`deny` glob patterns (`*`), and `risk` level.
- `mcp_check`: Evaluates `{ server, tool }`, appends the decision to `.dsh-mcp/audit.jsonl`, and returns `action` (`allow | deny | ask`), `matched`, `reason`, and `risk`. Precedence: (1) explicit `deny` blocks; (2) explicit `allow` permits even if high risk; (3) empty `tools` → `ask`; (4) tool not in `tools` → `deny`; (5) declared `low`-risk → `allow`, `medium`/`high`/`critical` → `ask`.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Register an MCP server with `mcp_registry` (`action: "add"`), including `tools`, `risk`, and `allow`/`deny` patterns.
2. Run `mcp_check` for `{ server, tool }` to obtain an advisory decision and append to `.dsh-mcp/audit.jsonl`.

## Boundaries & Limitations

- Advisory preflight check only, not an MCP proxy; does not intercept, launch, or proxy traffic.
- Unsigned local JSONL audit log; no OAuth, secret storage, or remote sync; relies on operator-supplied risk labels.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
