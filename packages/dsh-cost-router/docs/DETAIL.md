# Cost router — detail

`dsh-cost-router` turns a model catalogue into a deterministic routing decision and a local spend log. It is deliberately a decision tool: the caller decides whether to honour the recommendation.

## Implemented

- Policy normalization: trimmed names, numeric prices, quality clamped to 1–5, malformed models dropped, optional budget (absent means no cap, explicit `0` means zero budget).
- `costOf` — `tokensIn/1000 * inputPer1k + tokensOut/1000 * outputPer1k`, rounded to six decimals.
- `route` — quality-aware, budget-aware selection with three tiers:
  1. cheapest candidate meeting both quality and budget;
  2. best-quality affordable candidate when nobody meets the quality bar;
  3. cheapest candidate overall with an explicit overrun reason.
- Alternatives include per-model cost, quality, and both boolean flags.
- `record` — immutable append of a normalized `{ ts, model, tokensIn, tokensOut, cost }` record.
- `summarizeRecords` — total cost/tokens plus per-model aggregation and malformed-line count.
- `route_model` and `cost_record` Host tools with path overrides.

## Not implemented

- No live pricing feed and no currency conversion.
- No provider-side budget enforcement, no proxy/interception.
- No automatic roll-up of the JSONL log into `budgetLeft`.
- No signing or hash chain on the cost log.
- No UI.

## Files

- `lib/logic.js` — pure routing, cost, and aggregation functions.
- `test/logic.test.js` — 8 `node:test` cases.
- `index.js` — registers `route_model` and `cost_record` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `.dsh-cost/policy.json`, `.dsh-cost/records.jsonl` — default runtime paths (workspace-relative, created on first write).
- `locale/en.json`, `locale/zh.json` — plugin title and description.
