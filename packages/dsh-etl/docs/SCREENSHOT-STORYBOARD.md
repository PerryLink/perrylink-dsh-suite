# dsh-etl Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-etl` and confirm `etl_plan`, `etl_run`, and `etl_lineage` are registered.
2. **Plan & Lineage**: Run `etl_plan` and `etl_lineage` on a 3-step extract/transform/load pipeline showing topological order and output-to-input edges.
3. **Run Ledger**: Run `etl_run` to append a run entry to `.dsh-etl/runs.jsonl` and inspect per-step status.
