# dsh-run-alert

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Threshold alerts for agent run metrics. It compares the current failure rate, cost, duration, or token count against declarative rules and returns what fired, what did not fire, and why. It does not send notifications.

## Tools

- `alert_check` — evaluate `.dsh-alert/rules.json` against the supplied `metrics`. Returns `triggered`, `untriggered` (each with a comparison or missing-data reason), `invalid` rules, and a summary.
- `alert_rules` — `action: "list"` shows usable rules; `action: "validate"` additionally reports whether the document is usable.

## Rules

```json
{
  "rules": [
    { "id": "failure-rate", "metric": "failureRate", "op": ">=", "threshold": 0.2, "window": 5 },
    { "id": "cost-budget", "metric": "cost", "op": ">", "threshold": 12.5 },
    { "id": "slow-run", "metric": "durationMs", "op": ">", "threshold": 120000, "window": 3 },
    { "id": "token-cap", "metric": "tokens", "op": ">", "threshold": 250000 }
  ]
}
```

- `metric`: `failureRate` (0–1 fraction), `cost`, `durationMs`, or `tokens`.
- `op`: `>`, `<`, or `>=`.
- `threshold`: finite number.
- `window`: positive integer, default `1`. It is the number of most recent samples averaged before comparing.

Rules are invalid — and reported with a reason — when the metric or op is unknown, the threshold is not finite, the window is not a positive integer, the id is duplicated, or the entry is not an object. Invalid rules are skipped, not fatal.

## Metrics

`metrics` is an object keyed by metric name. Each value can be:

```json
{ "failureRate": 0.31, "cost": "4.2", "durationMs": { "value": 9500 }, "tokens": [1200, 1500, 1800] }
```

An array (or `{ values }` / `{ samples }`) is reduced to the mean of its last `window` numeric samples. A scalar always has `samples: 1`, whatever the window says. Non-numeric or empty values make the rule untriggered with `value: null` and a reason such as `metric "cost" is missing` or `metric "cost" has no numeric samples`.

## State files

Read-only rules input, default `.dsh-alert/rules.json`. The plugin writes nothing. A missing or invalid rules file raises an error naming the resolved path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-run-alert
```

## Limitation

This release evaluates one point in time against one rules file. It has no history, cooldown, deduplication, hysteresis, or notification delivery (no Slack, email, or webhook). `window` requires the caller to supply samples; the plugin does not collect metrics from traces itself. Averaging samples can hide a single spike, so a max- or percentile-based rule is not available yet. `failureRate` is compared as given, not normalized from a percentage.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
