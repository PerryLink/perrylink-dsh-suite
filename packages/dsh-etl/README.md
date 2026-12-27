# dsh-etl

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Declarative extract-transform-load pipelines: check the dependency graph, record run outcomes, and inspect lineage without moving data from a plugin process.

## Tools

- `etl_plan` — normalize a pipeline, topologically order it, and report cycles or bad dependencies.
- `etl_run` — run the plan with the default no-op handler, record per-step status, and append a run ledger entry.
- `etl_lineage` — return pipeline nodes plus dependency and output-to-input edges.

## Pipeline format

```json
{
  "steps": [
    { "id": "extract", "type": "extract", "input": "s3://bucket/users.csv", "output": "raw/users.json", "dependsOn": [] },
    { "id": "clean", "type": "transform", "input": "raw/users.json", "output": "staging/users.json", "dependsOn": ["extract"] },
    { "id": "load", "type": "load", "input": "staging/users.json", "output": "warehouse.users", "dependsOn": ["clean"] }
  ]
}
```

The default file is `.dsh-etl/pipelines.json`. It can hold a single pipeline with `steps`, or a map of pipelines selected with `pipelineId`.

## State files

- `.dsh-etl/pipelines.json` — default pipeline definition.
- `.dsh-etl/runs.jsonl` — append-only run ledger written by `etl_run` unless `dryRun` is true.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-etl
```

## Limitation

This release is a planner and ledger, not an execution engine. It does not read, transform, or write datasets, connect to warehouses, schedule jobs, retry failures, or run steps concurrently. `etl_run` records every planned step as succeeded because it uses a no-op handler; tool callers cannot yet inject their own handler. Output paths are opaque strings.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
