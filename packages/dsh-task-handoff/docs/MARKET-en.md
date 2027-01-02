# dsh-task-handoff Market Listing (English)

## One-Line Positioning
A local structured task handoff ledger for DSH that captures goals, completed items, pending work, files, and decisions across agents, sessions, or shifts.

## Target Users & Use Cases
- Multi-agent pipelines passing work across build, QA, and release roles without losing critical context.
- Long-running troubleshooting or shift handoffs that need a clear record of what is done, what remains, and why decisions were made.
- Local workspaces seeking an inspectable JSON ledger rather than an external message broker.

## Key Highlights
1. **Structured Handoff Schema**: `handoff_create` captures `goal`, `done`, `pending`, `files`, and `decisions` in one clean record.
2. **Idempotent Acceptance**: `handoff_accept` stamps `acceptedAt` and `acceptedBy` safely even if invoked repeatedly.
3. **Filtered Markdown Summaries**: `handoff_list` sorts newest first and filters by `status`, `to`, `from`, or keyword `q`.

## Listing Metadata Check
- Package: `dsh-task-handoff` (`0.1.2`, Apache-2.0)
- Permissions: `tools:register`, `fs:read`, `fs:write`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
