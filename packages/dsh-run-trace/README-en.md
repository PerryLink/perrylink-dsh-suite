# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only agent run trace summarizer and failure classifier for DSH. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`
- **License**: Apache-2.0

## Why This Plugin

Debugging long agent traces line by line makes it hard to spot slow tools, token spikes, and recurring error types. `dsh-run-trace` parses trace files or inline events read-only to report duration, token, and tool totals, surface the five slowest tools, and group failures into clear triage categories.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `trace_summarize` | Summarizes duration, tokens, tool calls, and status counts | Accepts `tracePath` or inline `events` plus optional `limit` (keeps the most recent N events); returns `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus`, and top 5 `slowestTools` |
| `trace_failures` | Lists failed events with triage categories and counts | Accepts `tracePath` or inline `events` plus optional `limit` (default `20`); assigns `category` (`timeout`, `permission`, `tool`, `model`, `context`, or `unknown`) and returns `byCategory` |

Accepts JSON arrays, `{ events }`, single event objects, or JSONL; malformed entries are counted as `malformed` and skipped instead of aborting.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-run-trace
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## Quick Start & Configuration

1. **Summarize a trace**: Place a trace at `.dsh-run-trace/trace.jsonl` (or pass `tracePath`/`events`) and call `trace_summarize` to inspect totals and `slowestTools`.
2. **Triage failures**: Call `trace_failures` to group errors into `timeout`, `permission`, `tool`, `model`, `context`, or `unknown`.

Read-only default path is `.dsh-run-trace/trace.jsonl` (overridable via `tracePath` or inline `events`); writes nothing to disk.

## Boundaries, Safety & Docs

- **Keyword-based triage hint**: Failure classification uses keyword matching as a triage hint rather than full root-cause analysis.
- **Read-only scope**: Does not collect traces, correlate parent/child spans, or read provider billing records; token totals are only as accurate as the trace events.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
