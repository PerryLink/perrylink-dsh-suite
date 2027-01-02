# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline declarative MES/ERP field mapping and validation plugin for flat JSON records in DSH (version `0.1.2`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any MES/ERP/SCADA vendor.

## What It Does

`dsh-mes-connector` writes no state and reads local JSON only, registering two tools:

- `mes_map`: Accepts `records`/`recordsPath` and `mapping`/`mappingPath`, returning `ok`, `summary`, mapped `records`, `errors`, `mappingErrors`, and `warnings`. Supports four transforms — `direct`, `number` (strips commas, returns JSON number), `date` (UTC ISO 8601), and `uppercase` — over top-level keys declared in `sourceFields`/`targetFields` (duplicate targets are errors; first rule wins if mapping still runs).
- `mes_validate`: Validates an inline `mapping` and returns `ok`, `errors`, `warnings`, and a structural `summary` without touching records.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`

## Quick Start

1. Validate your declarative `sourceFields`, `targetFields`, and `rules` with `mes_validate`.
2. Transform local JSON records with `mes_map` and review row `errors` and `warnings`.

## Boundaries & Limitations

- Offline mapping and validation helper only; does not establish live MES, ERP, SCADA, or OPC connections, authenticate, or send data over the network.
- Top-level keys only (no nested object/array paths, vendor schema discovery, or unit conversions); `date` relies on JavaScript Date parsing and `number` does not handle currency symbols.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
