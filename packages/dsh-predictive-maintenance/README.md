# dsh-predictive-maintenance

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Weighted maintenance risk scoring for asset summaries. It takes a flat snapshot of runtime hours, cycles, temperature, vibration, and days since service, then returns a 0–100 risk score, the reasons behind it, and a horizon-ranked maintenance plan.

## Tools

- `maintenance_score` — takes `asset` or `assetPath`, plus optional `thresholds`; returns `id`, `score`, `level`, `reasons`, `missing`, and `summary`.
- `maintenance_plan` — takes `assets` or `assetsPath` and optional `horizonDays`; returns due `items`, `warnings`, and `summary` counts.

## Asset shape

```json
{
  "id": "PUMP-07",
  "runtimeHours": 7200,
  "cycles": 450000,
  "temperatureC": 78,
  "vibrationMm": 4.2,
  "lastServiceDays": 140
}
```

All five metrics are optional. Missing or non-numeric values are listed in `missing` and add no risk; they also raise the plan's `incomplete` count.

## Scoring

Each metric has a weight: runtime hours 25, cycles 20, temperature 15, vibration 25, and days since service 15. Contributions are:

- zero at zero;
- half the weight at the warning threshold;
- the full weight at or above the critical threshold;
- a linear ramp between warning and critical, and below warning.

The weighted total is rounded and clamped to 0–100. Levels are `low` (<20), `moderate` (<45), `high` (<70), and `critical` (≥70). With no custom thresholds, all five metrics at their warning values score 50; all at their critical values score 100.

| Metric | Warn | Critical |
|---|---|---|
| runtimeHours | 6000 | 9000 |
| cycles | 400000 | 600000 |
| temperatureC | 70 | 90 |
| vibrationMm | 3.5 | 6 |
| lastServiceDays | 120 | 180 |

Override any metric with `{ "warn": 5000, "critical": 8000 }`, or pass a bare number to use it as the critical threshold (warning is 75% of it). `reasons` explains every metric that contributes points: `critical` at or above critical, `warning` at or above warning, and `info` for a below-warning contribution.

`maintenance_plan` maps the score to a due band: immediate (0 days, score ≥70), urgent (7 days, ≥45), planned (30 days, ≥20), watch (90 days, >0), or monitor-only (0). The default horizon is 30 days. Bands beyond the horizon are counted as `deferred`.

## State files

This plugin writes no state. It reads the asset or asset array given by path, or uses inline JSON.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-predictive-maintenance
```

## Limitation

This is a **heuristic threshold score, not a trained predictive-maintenance model**. It does not connect to sensors, historians, PLCs, SCADA, MES, or any network, and it has no time-series history, trend detection, degradation curve, failure probability, or remaining-useful-life estimate. The default thresholds are examples and are not OEM limits or safety limits. A score of 0 does not prove an asset is healthy, and a high score does not identify the failed component. The plan is prioritisation support only; inspection, engineering judgment, and the site's safety procedures remain authoritative.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
