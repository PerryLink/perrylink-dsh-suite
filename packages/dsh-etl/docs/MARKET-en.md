# dsh-etl Marketplace Details (English)

## What It Solves
Validates and topologically sorts declarative ETL pipelines, traces node and output-to-input data lineage, and appends run entries to a local JSONL ledger without moving data in the plugin process.

## Core Tools
- `etl_plan`: Normalizes a pipeline from `.dsh-etl/pipelines.json` or inline input, topologically sorts steps, and flags cycles or bad dependencies.
- `etl_run`: Executes the plan with a no-op handler and appends to `.dsh-etl/runs.jsonl` unless `dryRun` is true.
- `etl_lineage`: Returns pipeline nodes plus dependency and output-to-input edges.

## Security & Boundaries
Host-only with zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`. Planner and ledger only — not a data execution engine.
