# Run alerts — detail

`dsh-run-alert` answers one question: **are any run metrics past their thresholds, and if not, exactly how close are they?** It reports both sides of every rule, so a silent result is still explainable.

## What is implemented

- Rules document parsing from `{ rules }` or a bare array.
- Validation with per-rule reasons for unknown metric, unknown op, non-finite threshold, invalid window, duplicate id, and non-object entries.
- Threshold evaluation for `>`, `<`, and `>=`.
- Metric value normalization: number, numeric string, `{ value }`, sample arrays, `{ values }`, and `{ samples }`.
- Windowing: the mean of the last `window` numeric samples.
- Untriggered explanations with the inverted comparison, missing metric name, or unusable value.
- Summary counts overall, per metric, a headline, and an `ok` flag.
- List and validate modes for the rules file.

## What is not implemented

- No metric collection: the caller supplies `metrics`.
- No alert history, state machine, cooldown, deduplication, or hysteresis.
- No notification delivery (Slack, email, webhook, pager).
- No percentile, max, min, or rate-of-change rules; `window` aggregates by mean only.
- No `<=`, `=`, or compound rules.
- No UI beyond tool output.

## Files

- `lib/logic.js` — pure rules normalization, metric reading, evaluation, and summary logic, covered by tests.
- `index.js` — DSH Host plugin registration using `defineTool`, rules file loading, and tool output schemas.
- `test/logic.test.js` — `node:test` coverage of validation, operators, boundaries, windows, alternate metric forms, invalid rules, summaries, and malformed input.
- `.dsh-alert/rules.json` — default read-only rules path.
