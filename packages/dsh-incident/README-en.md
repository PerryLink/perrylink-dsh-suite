# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Single-file local incident register and Markdown postmortem reporter for DSH with severity aliases and MTTR calculation.

> **Non-Affiliation Notice**: `dsh-incident` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Open Incidents (`incident_open`)**: Records a new incident with `title`, optional `id` (auto `INC-N`), `severity`, `status`, timestamps, `rootCause`, `timeline`, and `actions`.
- **Update Incidents (`incident_update`)**: Updates an incident by `id`—replacing `status`, `severity`, `rootCause`, and timestamps while appending `timeline` and `actions`; transitioning to `resolved` fills `resolvedAt` and moving away clears it.
- **Markdown Reports & MTTR (`incident_report`)**: Renders Markdown for a single `id` or the full register with severity counts and MTTR, optionally saving to `outPath`.
- **Aliases & MTTR Formula**: Normalizes `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, and `triage`/`ack` → `investigating`; MTTR is the mean of `resolvedAt - startedAt` (falling back to `detectedAt`) across `resolved` incidents with parseable timestamps.

## Installation

```bash
dsh plugin --profile <name> add dsh-incident
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Tools & State File

- **`incident_open` / `incident_update` / `incident_report`**: Manage incidents in `.dsh-incident/incidents.json` and export Markdown reports via optional `outPath`.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.3`
- **Permissions**: `tools:register`, `fs:read`, `fs:write`

## Boundaries & License

Single-file local register with no concurrency control (simultaneous writers can overwrite each other); does not page or sync with PagerDuty, Jira, or alerting systems, and timestamps are not timezone-normalized. Licensed under Apache-2.0.
