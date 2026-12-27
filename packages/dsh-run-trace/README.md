# dsh-run-trace

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Summarize an agent run trace and explain failures. It is a read-only analysis tool: it parses trace files or inline events, reports duration/token/tool totals, and classifies failed steps as timeout, permission, tool, model, context, or unknown.

## Tools

- `trace_summarize` — return `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus`, and the five `slowestTools`. Input: `tracePath` or inline `events`; optional `limit` keeps only the most recent N events.
- `trace_failures` — return failed events with a `category` on each item, plus `byCategory` counts. Input: `tracePath` or inline `events`; optional `limit` caps the returned failures (default 20).

## Trace format

A trace is a JSON array, an object with an `events` array, a single event object, or JSONL. Events are loosely shaped:

```json
{ "ts": "2026-12-05T10:00:00Z", "type": "tool", "tool": "bash", "status": "ok", "durationMs": 120, "tokensIn": 40, "tokensOut": 12 }
```

Malformed entries are counted as `malformed` and skipped instead of failing the whole analysis.

## State files

None are written. The default read path is `.dsh-run-trace/trace.jsonl`; override it with `tracePath` or pass `events` inline.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-run-trace
```

## Limitation

Classification is keyword-based, so it is a triage hint rather than a root-cause analysis. The plugin does not collect traces itself, correlate parent/child spans, or read provider billing records. Token counts are only as accurate as the trace events.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
