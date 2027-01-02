# dsh-run-alert Market Overview (English)

## Positioning

A read-only, point-in-time run metric alert evaluator and rule validator for DSH that checks failure rate, cost, duration, and token thresholds without an external monitoring stack.

## Problem & Value

- **Lightweight gatekeeping**: After a batch run or CI pass, teams often need a fast threshold check without deploying a full alerting service.
- **Fragile rule files**: A single malformed rule shouldn't crash evaluation for all other valid rules.
- **How this plugin helps**: `alert_rules` lists or validates `.dsh-alert/rules.json`, while `alert_check` averages the last `window` numeric samples from scalars, arrays, `{ values }`, or `{ samples }` and separates `triggered`, `untriggered` (with reasons), and non-fatally skipped `invalid` rules.

## Key Scenarios

1. **Post-run threshold gating**: Evaluate `failureRate`, `cost`, `durationMs`, and `tokens` snapshots immediately after execution.
2. **Pre-flight rule validation**: Catch invalid operators, non-finite thresholds, or bad window values via `alert_rules`.
3. **Trailing-window smoothing**: Pass recent metric arrays to average over `window` samples instead of reacting to a single outlier.

## Explicit Boundaries

- Point-in-time stateless evaluation only—no history, cooldown, deduplication, hysteresis, or max/percentile rules.
- Sends no Slack, email, or webhook notifications; reads `.dsh-alert/rules.json` read-only and writes nothing to disk.
