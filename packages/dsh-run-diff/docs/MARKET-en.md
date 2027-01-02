# dsh-run-diff Market Overview (English)

## Positioning

A read-only aggregate run-diff plugin for DSH that quantifies shifts in steps, input/output tokens, duration, tool usage, and failures between two runs.

## Problem & Value

- **Hard-to-spot run shifts**: Comparing two raw JSON or JSONL traces by hand after a prompt or model change is slow and error-prone.
- **Brittle log parsers**: A single broken JSONL line shouldn't abort an entire comparison.
- **How this plugin helps**: `diff_runs` accepts inline arrays, `{ events }`, JSON, or JSONL (defaulting to `.dsh-run-diff/a.json` and `.dsh-run-diff/b.json`), returns deltas for `steps`, `tokensIn`, `tokensOut`, and `durationMs`, breaks down `tools` and `failures` changes, sorts `topChanges` by absolute delta, and counts unparsable JSONL lines as `malformed`.

## Key Scenarios

1. **Prompt and model iteration**: Diff baseline and candidate runs to see cost, token, or latency jumps immediately.
2. **Tool-usage audits**: Inspect `tools.{added,removed,changed,unchanged}` after enabling or adjusting tools.
3. **Failure shift checks**: Review `failures.{added,removed,changed}` to see which error classes appeared or disappeared.

## Explicit Boundaries

- Aggregate statistics only—does not run or resume traces, pair events by ID, align timestamps, diff prompt/output text, attribute tokens per tool, or issue regression verdicts.
- Strictly read-only; writes no state to disk.
