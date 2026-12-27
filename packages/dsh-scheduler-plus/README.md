# dsh-scheduler-plus

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

An interval-job ledger with dependencies, retries, and dispatch tracking, layered **on top of** the official `schedule` tool — it does not replace, pause, or edit official scheduled tasks. Use `schedule` for reminders and prompts, and this plugin when the work is a chained data or report pipeline.

## Tools

- `job_add` — add `{ intervalMinutes, command, dependsOn, retries }`; the id defaults to a command-derived id and duplicate ids are rejected.
- `job_list` — show status, next run, due flag, blockers, and failure counts.
- `job_run` — two-phase dispatch: the first call returns due commands and marks them `running`; call again with `id` and `result: "ok" | "failed"` to record the outcome and schedule the next run. Passing `id` dispatches that job even when its `nextRun` is in the future.

## Job format

```json
{
  "id": "refresh",
  "intervalMinutes": 60,
  "command": "refresh the daily extract",
  "dependsOn": [],
  "retries": 1,
  "status": "pending",
  "nextRun": "2025-01-01T01:00:00.000Z"
}
```

Status values: `pending`, `ok`, `running`, `failed`, `done`. A dependency is satisfied once it has completed at least one run (`ok` or `done`). A failed run consumes one retry; once the budget is spent the job becomes `failed` and stops being due until the ledger is edited.

## State file

- `.dsh-jobs/jobs.json` — default ledger, stored as `{ "version": 1, "jobs": [...] }`.

## Relationship to the official schedule

The official `schedule` tool owns time-based reminders delivered by the Host. `dsh-scheduler-plus` owns its own JSON ledger, dependency graph, and manual dispatch loop. It never enumerates, mutates, or cancels official schedule entries.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-scheduler-plus
```

## Limitation

This plugin does **not** spawn processes or call a shell. `job_run` returns the commands for the agent (or a human) to execute with the normal tools, then records the outcome; nothing runs if nobody executes it. There is no background timer: due state is computed when a tool is called. A job left in `running` after a crash must be resolved with `job_run { id, result: "failed" }`. The ledger is a single local JSON file with no locking, multi-host coordination, or cron expression parser.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
