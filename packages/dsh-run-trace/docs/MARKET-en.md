# dsh-run-trace Market Overview (English)

## Positioning

A read-only agent run trace summarizer and failure classifier for DSH that surfaces duration, token totals, top slowest tools, and categorized failure counts in seconds.

## Problem & Value

- **Slow log inspection**: Scanning raw JSONL traces line by line hides slow tools and token totals.
- **Noisy errors**: Mixed failure messages lack a quick triage grouping.
- **How this plugin helps**: `trace_summarize` computes `total`, `durationMs`, `tokensIn`/`tokensOut`, `toolCalls`, `failures`, `byStatus`, and top 5 `slowestTools` (with optional recent-N `limit`), while `trace_failures` labels each failure as `timeout`, `permission`, `tool`, `model`, `context`, or `unknown` and skips malformed lines cleanly.

## Key Scenarios

1. **Post-run health check**: Inspect overall latency, token totals, and `slowestTools` immediately after a run.
2. **Fast failure triage**: Group failures by category to separate timeouts, permission issues, and model/tool errors.
3. **Read-only CI inspection**: Parse `.dsh-run-trace/trace.jsonl` or inline `events` without writing state.

## Explicit Boundaries

- Keyword-based triage hints only—not root-cause analysis.
- Does not collect traces, correlate parent/child spans, or read provider billing records; strictly read-only.
