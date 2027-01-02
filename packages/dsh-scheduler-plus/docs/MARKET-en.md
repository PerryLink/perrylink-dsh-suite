# dsh-scheduler-plus Market Listing (English)

## One-Line Positioning
A local two-phase recurring job scheduler layered on top of official DSH `schedule` with dependency gating, retries, and JSON state tracking—without touching official schedule entries.

## Target Users & Use Cases
- Teams running ordered recurring workflows in agent sessions where downstream tasks depend on upstream completion.
- Workflows that separate scheduling state from command execution so the agent controls when and how commands run.
- Developers who prefer inspectable local JSON state (`.dsh-jobs/jobs.json`) with zero background daemons or shell spawning.

## Key Highlights
1. **Focused Three-Tool Loop**: `job_add` registers jobs with intervals, dependencies, and retries; `job_list` inspects readiness and blockers; `job_run` dispatches due jobs and records `ok` or `failed` outcomes.
2. **Non-Intrusive Layering**: Never enumerates, mutates, pauses, or cancels official DSH `schedule` entries.
3. **Predictable Recovery**: Consumes retries cleanly on failure and recovers crash-stuck `running` jobs via an explicit `failed` report.

## Listing Metadata Check
- Package: `dsh-scheduler-plus` (`0.1.3`, Apache-2.0)
- Permissions: `tools:register`, `fs:read`, `fs:write`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
