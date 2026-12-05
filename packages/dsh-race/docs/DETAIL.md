# Multi-model race — detail

`dsh-race` turns a race definition into an explicit run list, then ranks caller-supplied scores against a weighted rubric.

## Implemented

- Race normalization with safe defaults for task, model names, cost, quality, and prompts.
- Run planning as a model × prompt cross-product, with per-run cost and estimated total cost.
- Cheapest and highest-quality model reporting.
- Rubric forms: `criteria[]` or `weights` map, with defaults inferred from score keys.
- Weighted 0–100 scores, clamping, and missing-criterion penalties.
- Deterministic ranking: score desc, lower cost, then name.
- Summary with winner, runner-up, gap, tied winners, average score, missing models, and a recommendation line.
- Read-only loading from `{ races: [] }`, a single race object, or an array.

## Not implemented

- No model invocation, routing, streaming, or latency measurement.
- No automatic judging, answer comparison, or statistical significance testing.
- No persistence of race runs or scores.
- No UI.

## Files

- `lib/logic.js` — pure planning, scoring, and summary, covered by tests.
- `index.js` — DSH Host plugin using `defineTool`.
- `.dsh-race/races.json` — default race path (read-only).
