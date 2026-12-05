# ETL pipelines — detail

`dsh-etl` treats an ETL pipeline as declarative data. It plans execution order, records a run ledger, and reports lineage, but it does not move data itself.

## What is implemented

- Pipeline normalization with defensive defaults.
- Topological ordering over `dependsOn`, stable by declaration order.
- Duplicate-id, missing-dependency, invalid-type, and empty-pipeline detection.
- Cycle detection with the actual cycle paths.
- Run status per step: `succeeded`, `failed`, or `blocked`; an optional handler can fail a step.
- Append-only JSONL run ledger.
- Lineage nodes plus dependency and output-to-input edges.

## What is not implemented

- No extractors, transforms, loaders, connectors, schedulers, retries, or concurrency.
- No data is read or written by `etl_run`; without a handler every planned step is recorded as succeeded.
- No artifact existence or checksum checks.
- No UI.

## Files

- `lib/logic.js` — pure planning, run, and lineage logic, covered by tests.
- `index.js` — Host plugin registering `etl_plan`, `etl_run`, and `etl_lineage`.
- `.dsh-etl/pipelines.json` — default pipeline definition path.
- `.dsh-etl/runs.jsonl` — default append-only run ledger.
