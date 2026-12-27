# dsh-run-replay

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A trace-to-regression tool. It extracts replayable tool-call steps from an agent run, records a stable argument summary and an expected result hash, then compares a later run against that plan to show missing steps, out-of-order calls, result mismatches, and unexpected extras.

It does **not** re-execute tools. It builds and checks a plan; running the tools again is left to the caller.

## Tools

- `replay_plan` — read a trace (`tracePath` or inline `events`) and return/write a plan of tool steps. Each step has `tool`, `eventIndex`, `ts`, `args` (`keys`, `chars`, `preview`, `hash`), and `expected` (`status`, `resultHash`, `errorHash`). Writes `.dsh-run-replay/plan.json` unless `dryRun` is true.
- `replay_diff` — compare a plan (`planPath` or inline `plan`) with actual calls/events (`actualPath` or inline `actual`). Returns `ok`, counts, and lists of `missing`, `order`, `mismatch`, and `unexpected`.

## Trace format

A trace may be a JSON array, `{ "events": [...] }`, one event object, or JSONL. Tool calls are recognized by a `tool`/`toolName` field or by `type` values such as `tool_call` or `function_call`. Arguments are read from `args`, `arguments`, `input`, `params`, or `tool_input`; results from `result`, `output`, `response`, `toolResult`, or `content`. Malformed entries are counted and skipped.

## Plan format

```json
{
  "version": 1,
  "steps": [
    {
      "step": 1,
      "tool": "search",
      "eventIndex": 1,
      "ts": "2026-12-05T10:00:00Z",
      "args": { "keys": ["q"], "chars": 12, "preview": "{\"q\":\"deploy\"}", "hash": "…" },
      "expected": { "status": "ok", "resultHash": "…", "errorHash": "" }
    }
  ]
}
```

Argument hashes use deterministic JSON (sorted keys) and SHA-256. Actual results are hashed the same way; when the plan has a result hash but the actual call has none, the diff reports `missing-result`.

## State files

- `.dsh-run-replay/trace.jsonl` — default trace input.
- `.dsh-run-replay/plan.json` — default plan output/input.
- `.dsh-run-replay/actual.json` — default actual-results input.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-run-replay
```

## Limitation

Replay is hash-based and structural. It does not re-run tools, capture environment variables, or prove that a replayed network/database call is idempotent. The plan stores only an argument summary, not full arguments, so a human cannot reconstruct a call from the plan alone. Hashes cover the JSON shape only: values that are semantically equal but differently typed (`1` vs `"1"`) hash differently. Trace and result fields must follow one of the recognized names; custom formats need a small adapter.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
