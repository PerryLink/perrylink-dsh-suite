# Run diff — detail

`dsh-run-diff` answers one question: **given two runs of the same task, what got slower, more expensive, or less reliable?** It returns a structural comparison and a short ranked list of the largest changes.

## What is implemented

- Trace normalization from event arrays, `{ events }` wrappers, JSON, and JSONL.
- Malformed-entry accounting: non-object events and unparsable JSONL lines are counted, not thrown.
- Aggregation of steps, input/output tokens, duration, tool calls, and failures.
- Tool-level differences: added, removed, changed (calls, failures, duration), unchanged count.
- Failure-key differences: added, removed, changed, keyed by tool name or event type.
- `topChanges`: metric and per-tool duration deltas, sorted by absolute size, capped by `limit`.
- Defensive numeric parsing: numeric strings accepted, negatives and `NaN` treated as zero.

## What is not implemented

- No event-level pairing or timeline alignment; aggregates are compared as a whole.
- No message, prompt, or tool-output text diff.
- No per-tool token attribution.
- No regression thresholds or pass/fail verdicts.
- No persistence, history, or UI.

## Files

- `lib/logic.js` — pure trace parsing, aggregation, and diff logic, covered by tests.
- `index.js` — DSH Host plugin registration using `defineTool` and file loading.
- `test/logic.test.js` — `node:test` coverage of aggregation, parsing, tool and failure diffs, top changes, and malformed input.
- `.dsh-run-diff/a.json` — default baseline trace path (read-only).
- `.dsh-run-diff/b.json` — default comparison trace path (read-only).
