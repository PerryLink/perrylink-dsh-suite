# Scheduler plus — detail

`dsh-scheduler-plus` adds a dependency-aware job ledger next to the official scheduler. The official `schedule` tool remains the owner of Host-delivered reminders; this plugin keeps its own state and never touches official entries.

## Implemented

- `addJob(jobs, job, now)` — immutable append/replace with normalization.
- `nextRun(job, from)` — interval arithmetic with defensive input handling.
- `dueJobs(jobs, now)` — runnable (`pending`/`ok`), time-ordered selection.
- `dependenciesSatisfied(job, jobs)` / `runDue(jobs, handler, now)` — dependency gating, retry consumption, and embedding API for async handlers.
- `claimDue` / `recordResult` — the two-phase dispatch used by the Host tool.
- `summarizeJobs` — due flags and blockers for listing.
- `job_add`, `job_list`, `job_run` tools with a configurable ledger path.

## Not implemented

- No process spawning or shell execution.
- No background timer or daemon; scheduling is evaluated on tool calls.
- No cron expressions, calendars, timezones, or priority queues.
- No multi-host locking or leader election.
- No UI.

## Files

- `lib/logic.js` — pure scheduling logic, covered by tests.
- `index.js` — DSH Host plugin registration and JSON ledger adapter.
- `test/logic.test.js` — node:test coverage.
- `.dsh-jobs/jobs.json` — default ledger path.
