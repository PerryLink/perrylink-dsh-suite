# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Read-only advisory MCP tool policy evaluator and rule validator for `.dsh-mcp/policy.json` in DSH (version `0.1.3`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any MCP proxy vendor.

## What It Does

`dsh-mcp-tool-policy` reads `.dsh-mcp/policy.json` without writing state and registers two tools:

- `mcp_policy_check`: Evaluates `{ server, tool }` against `.dsh-mcp/policy.json`, returning the winning action (`allow`/`ask`/`deny`), matching rule IDs, winning reason, default action, and whether the default was used. Supports exact or `*` `server`, exact or omitted/`*` `tool`, case-insensitive matching, and precedence **deny > ask > allow** (then declaration order); missing file falls back to an empty policy with default `ask`, malformed JSON errors, and invalid rule actions fail closed on normalization.
- `mcp_policy_rules`: `mode: "list"` (default) returns normalized rules and allow/ask/deny counts; `mode: "validate"` returns `valid`, `errors`, and `warnings`.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`

## Quick Start

1. Define MCP tool rules in `.dsh-mcp/policy.json`.
2. Run `mcp_policy_rules` (`mode: "validate"` or `"list"`) to verify and inspect rules.
3. Run `mcp_policy_check` for `{ server, tool }` to retrieve the winning decision and matching rule IDs.

## Boundaries & Limitations

- Advisory policy decision tool only, not an MCP proxy or enforcement layer.
- Read-only against `.dsh-mcp/policy.json`; no signatures, tamper evidence, UI, or live reload.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
