# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only multi-model race planning and weighted rubric scoring for DSH evaluations. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`
- **License**: Apache-2.0

## Why This Plugin

Before running side-by-side model evaluations, teams need a clear picture of the model × prompt matrix and abstract cost budget—and afterward, a deterministic way to rank scored results. `dsh-race` separates race planning and weighted rubric scoring into clean, read-only local tools without coupling evaluation math to live model calls.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `race_plan` | Expands a race definition into model × prompt runs with cost summaries | Accepts inline `race` or `path` (default `.dsh-race/races.json`); falls back to `task` text when `prompts` is omitted; returns per-run cost, estimated total cost, cheapest model, and highest-quality model |
| `race_score` | Scores and ranks models against a weighted rubric | Accepts `{ model, scores }` entries and `{ criteria }` or `{ weights, max }`; clamps values to `0..max`, treats missing/non-numeric entries as `0`, breaks ties by lower `cost` then model name; returns `winner`, `gap`, `ties`, and missing models |

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-race
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## Quick Start & Configuration

1. **Plan runs and budget**: Create `.dsh-race/races.json` (or pass `path` / inline `race`) and call `race_plan` to inspect the expanded run matrix and estimated total cost.
2. **Score evaluation results**: Pass your external or human scores to `race_score` with `{ criteria }` (or `{ weights, max }`) to determine the winner, score gap, ties, and any missing models.

Reads `.dsh-race/races.json` by default (overridable) and writes nothing to disk.

## Boundaries, Safety & Docs

- **Planning and scoring only**: Not a model router; never calls model APIs, executes prompts, measures latency, or verifies answer correctness.
- **Abstract cost unit**: `cost` is a caller-supplied abstract unit rather than live vendor billing.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
