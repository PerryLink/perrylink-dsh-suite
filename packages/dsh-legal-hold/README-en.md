# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Local legal hold ledger, completeness checker, and release logger plugin for DSH (version `0.1.2`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any e-discovery platform.

## What It Does

`dsh-legal-hold` stores legal hold records in `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, overridable via `path`) and registers three tools:

- `hold_create`: Creates a hold `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` and appends it to the local store.
- `hold_check`: Validates an inline hold, a stored hold by `id`, or all stored holds, reporting `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt`, and `invalid-startedAt`.
- `hold_release`: Marks a stored hold released with a release timestamp and optional note (idempotent).

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Record a legal hold with `hold_create` (`matter`, `custodians`, `sources`, `startedAt`).
2. Audit completeness and timestamps with `hold_check`.
3. Close out a hold with `hold_release` when preservation is no longer required.

## Boundaries & Disclaimer

- Record-keeping aid only; not legal advice or an evidence-preservation system.
- Does not place actual holds, notify custodians, freeze data, or provide file locking or tamper-evident audit trails.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
