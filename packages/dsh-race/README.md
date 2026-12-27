# dsh-race

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Plan a multi-model race, score the results against a weighted rubric, and summarize the winner. This package handles the **planning and scoring**; the caller runs the models and supplies their scores.

## Tools

- `race_plan` — expand a race into one run per model × prompt, with per-run cost, estimated total cost, cheapest model, and highest-quality model.
- `race_score` — score `{ model, scores }` results with a rubric, rank them, and return a summary with winner, gap, ties, and missing models.

## Race format

```json
{
  "races": [
    {
      "id": "launch-note",
      "task": "Draft a launch note",
      "models": [
        { "name": "alpha", "cost": 3, "quality": 8 },
        { "name": "beta", "cost": 7, "quality": 9 }
      ],
      "prompts": ["Write it in 120 words."]
    }
  ]
}
```

`prompts` is optional; when omitted, the task text is used as the single prompt. A race file may be `{ "races": [...] }`, a single race object, or an array.

## Rubric

```json
{
  "criteria": [
    { "id": "quality", "weight": 0.6, "max": 10 },
    { "id": "latency", "weight": 0.4, "max": 10 }
  ]
}
```

Or `{ "weights": { "quality": 0.6, "latency": 0.4 }, "max": 10 }`. Scores are clamped to `0..max`; a missing or non-numeric score counts as zero. Ties break by lower `cost`, then model name.

## State files

Read-only by default: `.dsh-race/races.json`. No planning or scoring result is persisted. Use `path` for another file, or `race` for an inline race.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-race
```

## Limitation

This is not a model router. It does not call models, execute prompts, measure latency, or verify answers. `cost` is an abstract unit supplied by the caller (it may be tokens, money, or latency), and `quality` is metadata used for reporting and tie-breaks only — the weighted rubric score is the ranking signal. Results must be scored by a human, a judge model, or another evaluator.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
