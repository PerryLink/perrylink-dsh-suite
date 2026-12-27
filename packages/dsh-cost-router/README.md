# dsh-cost-router

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local routing and bookkeeping plugin: given a price/quality policy and the remaining budget, it chooses which model a call *should* use and logs estimated spend. It never calls a model, never reads provider credentials, and never changes the profile.

## Tools

- `route_model` — takes `tokensIn`, `tokensOut`, `complexity`, `budgetLeft`, and optional `policyPath`; returns `model`, `estimatedCost`, `reason`, and `alternatives`.
- `cost_record` — takes `model`, `tokensIn`, `tokensOut`, and optional `recordsPath`/`policyPath`; prices the call from the policy when the model is known and appends one JSONL record.

## Policy

```json
{
  "default": "deepseek-chat",
  "budget": 25,
  "models": [
    { "name": "deepseek-chat", "inputPer1k": 0.28, "outputPer1k": 0.42, "quality": 3 },
    { "name": "deepseek-reasoner", "inputPer1k": 0.56, "outputPer1k": 2.19, "quality": 5 }
  ]
}
```

- `default` — name returned when the model list is empty.
- `budget` — optional total budget in the policy's own currency; `route_model`'s `budgetLeft` overrides it for one decision. When neither is set, routing is uncapped.
- `quality` — 1 (weakest) to 5 (strongest). `complexity` maps labels `low`/`medium`/`high` to 2/3/4, or accepts a numeric 1–5 level.
- Prices are per 1,000 tokens. The plugin assumes no currency and performs no currency conversion.

Routing preference: cheapest model that meets the quality level and fits the budget; otherwise the best-quality affordable model; otherwise the cheapest model with an explicit overrun reason. If the policy has no models, `route_model` returns the `default` name with cost `0` and a reason instead of failing.

## State files

| Path | Purpose |
|---|---|
| `.dsh-cost/policy.json` | Default policy. Missing file is treated as an empty policy, not an error. |
| `.dsh-cost/records.jsonl` | Append-only JSONL usage log. One record per `cost_record` call. |

Paths are relative to the workspace unless absolute. Both paths can be overridden per call.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-cost-router
```

## Limitation

Prices and quality scores are user-supplied heuristics, not live provider quotes. The router does not enforce the budget on the provider side, does not intercept calls made by other tools, and does not aggregate historical spend into `budgetLeft` automatically — pass the remaining budget explicitly. The cost log is append-only JSONL with no signature or tamper evidence. Records for models missing from the policy are stored at cost `0` and flagged as unpriced.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
