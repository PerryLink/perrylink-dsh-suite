# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Interval-job ledger with dependencies, retries, and two-phase dispatch tracking layered on top of the official DSH `schedule` tool. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`, `fs:read`, `fs:write`
- **License**: Apache-2.0

## Why This Plugin

The official `schedule` tool handles time-based reminders and prompts, while chained data or report pipelines also need job dependencies, retry budgets, and explicit dispatch records. `dsh-scheduler-plus` maintains its own local JSON ledger without touching official scheduled tasks, coordinating runs via a two-phase dispatch loop.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `job_add` | Adds an interval job to the ledger | Accepts `{ intervalMinutes, command, dependsOn, retries }`; defaults `id` from the command and rejects duplicate ids |
| `job_list` | Inspects job status and blockers | Shows status (`pending`, `ok`, `running`, `failed`, `done`), `nextRun`, due flag, blockers, and failure counts |
| `job_run` | Two-phase dispatch and outcome recording | First call returns due commands and marks them `running`; call again with `id` and `result: "ok" | "failed"` to record the outcome and schedule the next run; passing `id` dispatches even when `nextRun` is in the future |

A dependency is satisfied once it has completed at least one run (`ok` or `done`). Each failure consumes one retry; once spent, the job becomes `failed` and stops being due until the ledger is edited.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

## Quick Start & Configuration

1. **Register chained jobs**: Call `job_add` with `dependsOn` and `retries` to populate `.dsh-jobs/jobs.json`.
2. **Dispatch and report back**: Call `job_run` to fetch due commands, execute them with your normal tools, then call `job_run { id, result: "ok" | "failed" }` to record the outcome.

Default ledger path: `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).

## Boundaries, Safety & Docs

- **Separate from official `schedule`**: Never enumerates, mutates, pauses, or cancels official schedule entries.
- **No process spawning or background timer**: `job_run` only returns commands and records results without invoking a shell; due state is computed on tool call; a job stuck in `running` after a crash must be resolved via `job_run { id, result: "failed" }`; single local JSON file with no locking, multi-host coordination, or cron parser.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
