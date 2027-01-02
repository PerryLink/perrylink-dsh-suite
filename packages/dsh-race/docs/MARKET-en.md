# dsh-race Market Overview (English)

## Positioning

A read-only multi-model race planner and weighted rubric scorer for DSH that keeps evaluation matrix sizing and winner selection deterministic and transparent.

## Problem & Value

- **Unplanned evaluation matrices**: Teams often underestimate total run counts and abstract cost across model × prompt grids.
- **Inconsistent scoring**: Manual weighted totals and tie-breaking are error-prone when some models or criteria are missing.
- **How this plugin helps**: `race_plan` expands models × prompts (falling back to `task` when `prompts` is omitted) with per-run cost, estimated total cost, cheapest model, and highest-quality model; `race_score` scores `{ model, scores }` against `{ criteria }` or `{ weights, max }`, clamps to `0..max`, treats missing/non-numeric entries as `0`, breaks ties by lower `cost` then model name, and returns `winner`, `gap`, `ties`, and missing models.

## Key Scenarios

1. **Pre-run budget estimation**: Read `.dsh-race/races.json` to inspect total runs and abstract cost before starting.
2. **Weighted rubric ranking**: Aggregate human or external scores into a reproducible winner and margin.
3. **Tie and completeness checks**: Surface exact `ties` and missing models automatically.

## Explicit Boundaries

- Planning and scoring only—not a model router; never calls models, executes prompts, measures latency, or verifies answers.
- `cost` is a caller-supplied abstract unit; read-only and writes no state to disk.
