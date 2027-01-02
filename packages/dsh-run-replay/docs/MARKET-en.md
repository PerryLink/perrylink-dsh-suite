# dsh-run-replay Market Overview (English)

## Positioning

A trace-to-regression plugin for DSH that extracts deterministic SHA-256 tool-call plans from agent traces and diffs actual runs for missing, reordered, mismatched, or unexpected steps.

## Problem & Value

- **Fragile tool-chain regressions**: Scanning raw logs rarely makes missing calls, order changes, or output drift obvious.
- **Safe separation from side effects**: Teams often want structural regression checks without letting a replay tool re-trigger live APIs or databases.
- **How this plugin helps**: `replay_plan` extracts steps with canonical sorted-key SHA-256 argument and result hashes into `.dsh-run-replay/plan.json`, and `replay_diff` compares actual runs to report `missing`, `order`, `mismatch`, `unexpected`, and `missing-result`.

## Key Scenarios

1. **Baseline regression capture**: Freeze a golden trace into a repeatable plan before prompt or tool updates.
2. **Post-run verification**: Diff actual execution outputs against the plan to catch structural drift immediately.
3. **Dry-run inspection**: Preview extracted steps with `dryRun: true` without writing to disk.

## Explicit Boundaries

- Does not re-execute tools, capture environment variables, or prove idempotency.
- Stores argument summaries only (not full arguments) and hashes JSON shape strictly (`1` vs `"1"` differ).
