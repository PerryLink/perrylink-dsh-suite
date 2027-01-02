# dsh-cost-router Marketplace Details (English)

## What It Solves
Chooses the right model for a call based on user-defined per-1k token prices, quality scores, and remaining budget, then logs estimated spend to a local JSONL file.

## Core Tools
- `route_model`: Evaluates `tokensIn`/`tokensOut`, `complexity`, and `budgetLeft` against `.dsh-cost/policy.json` and returns `model`, `estimatedCost`, `reason`, and `alternatives`.
- `cost_record`: Prices a call from policy and appends one entry to `.dsh-cost/records.jsonl`.

## Security & Boundaries
Host-only with zero outbound network calls; never invokes models, reads credentials, or modifies profiles. Declares `tools:register`, `fs:read`, and `fs:write`. Prices are user heuristics and do not enforce provider-side budgets.
