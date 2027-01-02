# dsh-cost-router Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-cost-router` and verify `route_model` and `cost_record` are registered.
2. **Route by Budget & Quality**: Run `route_model` with a two-model policy showing selected `model`, `estimatedCost`, `reason`, and `alternatives`.
3. **Append Cost Record**: Run `cost_record` to log the call into `.dsh-cost/records.jsonl` and inspect the returned cost entry.
