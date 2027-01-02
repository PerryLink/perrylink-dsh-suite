# dsh-incident Market Overview (English)

## Positioning

A single-file local incident register and Markdown postmortem reporter for DSH workspaces: open, update, and report incidents with automatic severity/status aliases and MTTR calculation.

## Key Highlights

- **Alias Normalization**: Maps `sev1`–`sev4` to `critical`/`high`/`medium`/`low`, `closed`/`fixed` to `resolved`, and `triage`/`ack` to `investigating`.
- **Append-Friendly Updates**: `incident_update` appends `timeline` and `actions` while automatically setting `resolvedAt` when moving to `resolved` (and clearing it when reopened).
- **Instant Markdown & MTTR**: `incident_report` renders a single incident or the entire register with severity counts and mean time to resolve, with optional `outPath` export.

## Scope & Boundaries

- Suited for local on-call logs and postmortem drafting stored in `.dsh-incident/incidents.json`.
- Single-file register without concurrency locking; does not page or sync with PagerDuty/Jira/alerting systems, and does not normalize timezones.
