# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Read-only static translator and validator converting Claude Code `allow`/`deny`/`ask` permission rules into DSH-style objects (version `0.1.3`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or Anthropic / Claude Code.

## What It Does

`dsh-permission-migrate` writes no state and modifies no profile, registering two tools:

- `permission_migrate`: Converts inline `settings` or `settingsPath` (`allow`/`deny`/`ask`) into `{ action, tool, pattern, raw }` objects with per-action counts, warnings, and `format: "json" | "yaml"` output. Preserves tool names and pattern text (without rewriting Claude Code's `:*` shorthand) and maps bare tool names to `pattern: "*"`.
- `permission_validate`: Validates inline `rules`, `rulesPath`, or settings input, reporting `valid`, counts, and indexed issues — errors for unknown action, empty tool/pattern, non-object rule, or conflicting actions on the same `tool(pattern)`; warnings for missing `raw` provenance and duplicate identical rules.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`

## Quick Start

1. Run `permission_migrate` on a Claude Code settings file to produce JSON or YAML rule drafts.
2. Run `permission_validate` to catch empty fields, duplicates, and exact `tool(pattern)` conflicts before manual review.

## Boundaries & Limitations

- Static syntax translator only, not an enforcement layer; does not apply rules or modify any DSH profile.
- Does not verify tool existence or migrate hooks, sandbox, environment, model, or MCP settings; conflict detection covers identical `tool(pattern)` pairs only, not broader glob overlaps.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
