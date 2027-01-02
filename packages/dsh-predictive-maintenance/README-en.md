# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Heuristic predictive-maintenance risk scoring and horizon planning from equipment asset snapshots. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`
- **License**: Apache-2.0

## Why This Plugin

Maintenance teams often review scattered telemetry snapshots—runtime hours, cycle counts, temperature, vibration, and days since last service—without a quick way to prioritize work orders. `dsh-predictive-maintenance` converts single or fleet asset snapshots into transparent 0–100 heuristic risk scores, severity bands, and due-horizon maintenance plans completely offline.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `maintenance_score` | Scores a single equipment asset snapshot | Accepts `asset` or `assetPath` plus optional `thresholds`; returns `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing`, and `summary` |
| `maintenance_plan` | Builds a horizon-filtered maintenance schedule for multiple assets | Accepts `assets` or `assetsPath` plus optional `horizonDays` (default `30`); returns due `items`, `warnings`, and `summary` counts including `deferred` (beyond horizon) and `incomplete` |

Default optional metrics and weights (missing fields add no risk and increment `incomplete`): `runtimeHours` (weight 25, warn 6000 / crit 9000), `cycles` (weight 20, 400000 / 600000), `temperatureC` (weight 15, 70 / 90), `vibrationMm` (weight 25, 3.5 / 6), and `lastServiceDays` (weight 15, 120 / 180). Levels: `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70). Due bands: immediate (0d, ≥70), urgent (7d, ≥45), planned (30d, ≥20), watch (90d, >0), monitor-only (0).

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## Quick Start & Configuration

1. **Score a single asset**: Call `maintenance_score` with an inline `asset` object (or `assetPath`), optionally overriding warn/crit cutoffs via `thresholds`.
2. **Generate a fleet plan**: Call `maintenance_plan` with `assets` (or `assetsPath`) and `horizonDays` (default `30`) to inspect due `items`, missing-metric `warnings`, and `deferred` counts.

No global configuration file is required, and no local state is written to disk.

## Boundaries, Safety & Docs

- **Heuristic threshold scoring only**: Not a trained machine-learning model; does not perform time-series analysis, remaining useful life (RUL) forecasting, or replace OEM safety limits.
- **Offline and stateless**: Does not connect to sensors, historians, PLC, SCADA, MES, or any network endpoint, and writes no persistent state.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
