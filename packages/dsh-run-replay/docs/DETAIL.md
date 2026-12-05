# Run replay — detail

`dsh-run-replay` converts a trace into a compact expectation set and checks another run against it. The design target is a deterministic regression check for agent tool usage without re-executing tools.

## Implemented

- Tool-call detection from `tool`/`toolName`, or `type` values including `tool_call`, `tool-call`, `tool_use`, `function_call`, and `function-call`.
- Argument extraction from `args`, `arguments`, `input`, `params`, `toolInput`, and `tool_input`.
- Result extraction from `result`, `output`, `response`, `toolResult`, `tool_result`, and `content`.
- Deterministic argument/result hashing (sorted JSON keys, SHA-256) and a truncated, human-readable argument summary.
- `planReplay` output with step order, source event index, timestamp, argument summary, expected status, result hash, and error hash.
- `diffReplay` matching by tool (and by argument hash when both sides have one) with `missing`, `order`, `mismatch`, and `unexpected` reports.
- Tolerant trace parsing for JSON arrays, `{ events: [...] }`, single objects, and JSONL.
- Tools `replay_plan` (writes a plan by default) and `replay_diff`.

## Not implemented

- No tool re-execution, sandbox, or fixture substitution.
- No full argument storage in the plan; only a truncated preview and hash.
- No environment/working-directory capture, model-call replay, or timing replay.
- No semantic result comparison; only structural hash equality.
- No HTML/UI diff.
- No custom trace adapter or schema mapping.

## Files

- `lib/logic.js` — pure planning, hashing, parsing, and diff logic; covered by tests.
- `index.js` — Host plugin registration with `defineTool`.
- `.dsh-run-replay/trace.jsonl` — default trace input.
- `.dsh-run-replay/plan.json` — default plan output and diff input.
- `.dsh-run-replay/actual.json` — default actual-results input.
