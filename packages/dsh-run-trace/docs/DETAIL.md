# Run trace — detail

`dsh-run-trace` answers two questions about a finished agent run: **where did the time and tokens go, and why did steps fail?**

## Implemented

- Tolerant parsing of JSON arrays, `{ events: [] }`, single events, and JSONL.
- Aggregation of event count, total duration, input/output tokens, tool calls, failures, and status buckets.
- Slowest-tool ranking (top five) by summed duration, with call, failure, and max-duration detail.
- Failure classification: `timeout`, `permission`, `tool`, `model`, `context`, `unknown`.
- Cause priority: timeout, permission, context, model, tool; explicit `category` wins.
- Inline `events` input or `tracePath`; optional `limit`.

## Not implemented

- No trace collection, span tree reconstruction, or flame graph.
- No model-provider pricing or billing reconciliation (see `dsh-cost-router`).
- No streaming/tail mode.
- Classification is keyword heuristics, not causal proof.

## Files

- `lib/logic.js` — pure parser, summary, failure, and classification logic.
- `index.js` — DSH Host plugin registration with `defineTool`.
- `.dsh-run-trace/trace.jsonl` — default read path (never created by this plugin).
