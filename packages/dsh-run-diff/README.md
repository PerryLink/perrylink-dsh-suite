# dsh-run-diff

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Compare two agent run traces and report what changed: steps, tokens, duration, tool calls, and failures. It is a read-only analysis tool; it never runs or resumes either run.

## Tools

- `diff_runs` — compare `a`/`aPath` with `b`/`bPath` and return:
  - deltas for `steps`, `tokensIn`, `tokensOut`, and `durationMs`;
  - `tools.added`, `tools.removed`, `tools.changed` (calls, failures, duration), and `tools.unchanged`;
  - `failures.added`, `failures.removed`, `failures.changed` keyed by tool or event type;
  - `topChanges`, the largest metric and per-tool duration changes, sorted by absolute delta.

Inputs may be inline event arrays, `{ "events": [...] }` objects, JSON files, or JSONL files. Unparsable JSONL lines are counted as `malformed` instead of aborting the diff.

## Example

```json
{
  "a": [
    { "type": "tool_call", "tool": "read_file", "status": "ok", "durationMs": 100, "tokensIn": 10 },
    { "type": "model", "status": "error", "durationMs": 900, "error": "timeout" }
  ],
  "b": [
    { "type": "tool_call", "tool": "read_file", "status": "ok", "durationMs": 80, "tokensIn": 10 },
    { "type": "tool_call", "tool": "write_file", "status": "ok", "durationMs": 200 },
    { "type": "model", "status": "ok", "durationMs": 400, "tokensIn": 120, "tokensOut": 40 }
  ]
}
```

Event fields are loosely matched: `tool` or `name` identifies a tool, `status` may be `ok`/`error` (or any success/failure synonym), and `tokensIn`, `tokensOut`, and `durationMs` accept finite numbers or numeric strings. Negative and non-numeric values count as zero.

## State files

This plugin writes nothing. Default inputs, used when neither an inline value nor an explicit path is passed:

- `.dsh-run-diff/a.json` — baseline trace;
- `.dsh-run-diff/b.json` — comparison trace.

A missing file raises an error naming the resolved path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-run-diff
```

## Limitation

This release compares aggregate run statistics, not individual messages. It does not pair events by id, align timestamps across runs, diff prompt or tool-output text, or attribute token usage to a single tool. Unparsable JSONL lines become `null` entries and are counted as `malformed`; an unreadable or missing whole trace aborts the diff. Deltas are descriptive only: a positive `durationMs` delta is not a regression verdict.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
