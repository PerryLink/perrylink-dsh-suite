# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Extracts replayable tool-call regression plans from agent traces and diffs actual runs against expected SHA-256 result hashes. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`, `fs:read`, `fs:write`
- **License**: Apache-2.0

## Why This Plugin

Regression testing an agent tool chain requires turning past traces into a repeatable checklist and verifying whether a new run preserved the same call sequence and outputs. `dsh-run-replay` extracts tool steps with canonical SHA-256 argument and result hashes, then compares actual runs to report missing steps, out-of-order calls, mismatches, and unexpected extras.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `replay_plan` | Builds a replayable plan of tool steps from a trace | Accepts `tracePath` or inline `events`; emits steps with `tool`, `eventIndex`, `ts`, `args` (`keys`, `chars`, `preview`, `hash`), and `expected` (`status`, `resultHash`, `errorHash`); writes `.dsh-run-replay/plan.json` unless `dryRun: true` |
| `replay_diff` | Diffs a plan against actual tool calls/events | Accepts `planPath`/inline `plan` and `actualPath`/inline `actual`; returns `ok`, counts, and `missing`, `order`, `mismatch`, `unexpected` lists (reports `missing-result` when an expected result hash has no actual result) |

Accepts JSON arrays, `{ events }`, single event objects, or JSONL; skips and counts malformed entries; hashes deterministic sorted-key JSON with SHA-256.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-run-replay
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## Quick Start & Configuration

1. **Generate a plan**: Place a baseline trace at `.dsh-run-replay/trace.jsonl` (or pass `tracePath`/`events`) and run `replay_plan` to write `.dsh-run-replay/plan.json`.
2. **Diff an actual run**: Execute the tools on your side, save results to `.dsh-run-replay/actual.json` (or pass `actualPath`/`actual`), and run `replay_diff` to inspect missing, reordered, mismatched, or unexpected calls.

Default state files: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json`, and `.dsh-run-replay/actual.json` (all overridable).

## Boundaries, Safety & Docs

- **Does not re-execute tools**: Only builds and checks plans; execution is left to the caller. Does not capture environment variables or prove network/database idempotency.
- **Structural hash limits**: Stores only argument summaries (not full arguments), hashes JSON shape strictly (`1` vs `"1"` differ), and requires recognized trace/result field names.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
