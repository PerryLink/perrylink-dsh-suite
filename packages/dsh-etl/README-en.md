# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Declarative ETL pipeline planner, run ledger, and lineage plugin for DeepSeek Harness.** Validates and topologically orders extract-transform-load graphs, logs run outcomes to a local JSONL ledger, and inspects node and output-to-input lineage without moving data in the plugin process. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-etl
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-etl
```

Trigger planning or lineage inspection in conversation, for example:

> Use `etl_plan` to topologically order `.dsh-etl/pipelines.json`, `etl_lineage` to inspect data edges, or `etl_run` to append a run entry.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `etl_plan` | Normalize, topologically sort, and validate dependencies | Inputs inline pipeline or `.dsh-etl/pipelines.json` (optional `pipelineId`); returns ordered steps and cycle/dependency errors |
| `etl_run` | Run plan with default no-op handler and record ledger | Inputs pipeline and optional `dryRun`; records per-step status and appends to `.dsh-etl/runs.jsonl` unless `dryRun: true` |
| `etl_lineage` | Inspect pipeline graph and data lineage | Returns pipeline nodes plus dependency and output-to-input edges |

## State Files & Boundaries

- **Default state files**: `.dsh-etl/pipelines.json` (single `steps` pipeline or map keyed by `pipelineId`) and `.dsh-etl/runs.jsonl` (append-only run ledger).
- **Planner, not execution engine**: Does **not** read, transform, or write datasets, connect to warehouses, schedule jobs, retry failures, or execute steps concurrently.
- **Scope notice**: `etl_run` marks planned steps succeeded via a built-in no-op handler (custom handler injection is not yet supported), and input/output paths are treated as opaque strings.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
