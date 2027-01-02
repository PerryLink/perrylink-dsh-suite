# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Clinical pathway variance-check plugin for DeepSeek Harness.** Compares a standard clinical pathway against actual execution records to report completeness, step order, and day variance with placeholders for missing variance reasons. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Trigger a check in conversation, for example:

> Use `pathway_check` to compare `./data/pathway.json` against `./data/actual.json`, then run `pathway_variance` to calculate day deviations.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `pathway_check` | Check completeness, missing steps, and order conflicts | Inputs `pathway`/`pathwayPath` and `actual`/`actualPath`; returns completed, missing, optional-missing, unexpected items, `orderIssues`, late steps, completion rate, and `ok` |
| `pathway_variance` | Compute day variance and reason placeholders | Inputs `pathway`/`pathwayPath`, `actual`/`actualPath`, optional `toleranceDays` (default `0`); returns `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays`, and `totalDelayDays` |

## Rules & Boundaries

- **Readiness logic**: `pathway_check` sets `ok: false` on missing required steps, step-order contradictions, or unknown `stepId`; lateness alone does not clear `ok`.
- **Day variance & placeholders**: `pathway_variance` computes expected days starting from day 0; missing reasons receive `reasonPlaceholder: "<variance reason not recorded>"` and increment `unexplained`, separating signed `totalDeviationDays` from positive `totalDelayDays`.
- **Scope notice**: Administrative record variance check only — **not** clinical judgment or medical advice. Does not support branching pathways, shift calendars, or EHR integrations.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
