# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only aggregate diff between two DSH runs covering steps, tokens, duration, tool usage, and failures. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.3`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`
- **License**: Apache-2.0

## Why This Plugin

After changing prompts, switching models, or adjusting tools, scanning raw trace files by hand makes it hard to see how step counts, token usage, duration, and failure profiles shifted. `dsh-run-diff` compares two runs read-only (accepting inline arrays, `{ events }`, JSON, or JSONL) and surfaces aggregate deltas plus `topChanges` sorted by absolute magnitude.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `diff_runs` | Compares aggregate metrics, tool counts, and failures across two runs | Accepts `a`/`aPath` and `b`/`bPath` (defaults `.dsh-run-diff/a.json` and `.dsh-run-diff/b.json`); returns deltas for `steps`, `tokensIn`, `tokensOut`, `durationMs`, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}`, and `topChanges` sorted by absolute delta |

Fault tolerance: unparsable JSONL lines are counted under `malformed` instead of aborting the diff; negative or non-numeric metric values are counted as `0`.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-run-diff
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## Quick Start & Configuration

1. **Default files**: Place baseline and candidate runs at `.dsh-run-diff/a.json` and `.dsh-run-diff/b.json`, then call `diff_runs`.
2. **Custom inputs**: Pass `a`/`aPath` and `b`/`bPath` as JSON, JSONL, arrays, or `{ events }` to inspect metric deltas, tool/failure changes, and `topChanges`.

Strictly read-only with no global configuration and zero disk writes.

## Boundaries, Safety & Docs

- **Aggregate statistics only**: Does not run or resume traces, pair events by ID, align timestamps, diff prompt/output text, attribute tokens per tool, or issue regression verdicts.
- **Zero state writes**: Reads only the supplied inputs and never modifies traces or writes state files.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
