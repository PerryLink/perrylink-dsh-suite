# dsh-incident

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local incident register. It records severity, status, timeline, root cause, and remediation actions, then renders Markdown reports with MTTR. It is a bookkeeping tool; it does not page anyone or call an incident provider.

## Tools

- `incident_open` — add an incident with `title`, optional `id`, `severity`, `status`, timestamps, `rootCause`, `timeline`, and `actions`. Ids are generated as `INC-N` when omitted.
- `incident_update` — update one incident by `id`. Status, severity, root cause, and timestamps are replaced; `timeline` entries and `actions` are appended. Moving to `resolved` fills `resolvedAt`; moving away clears it.
- `incident_report` — render Markdown for one incident (pass `id`) or for the whole register, with severity counts and MTTR. Pass `outPath` to also write the Markdown to a file.

Severity aliases `sev1`–`sev4` map to `critical`, `high`, `medium`, and `low`. Status aliases such as `closed`/`fixed` map to `resolved`, and `triage`/`ack` map to `investigating`.

## State

The default file is `.dsh-incident/incidents.json`:

```json
{
  "incidents": [
    {
      "id": "INC-1",
      "title": "Checkout errors",
      "severity": "critical",
      "status": "resolved",
      "startedAt": "2026-01-01T10:00:00Z",
      "detectedAt": "2026-01-01T10:04:00Z",
      "resolvedAt": "2026-01-01T11:00:00Z",
      "timeline": [{ "ts": "2026-01-01T10:05:00Z", "text": "paged on-call" }],
      "rootCause": "expired payment certificate",
      "actions": ["rotated certificate"]
    }
  ]
}
```

MTTR is the mean of `resolvedAt - startedAt` (`detectedAt` when `startedAt` is missing) across incidents marked `resolved` whose timestamps parse. Incidents with invalid or missing timestamps still count as resolved but are not measured.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-incident
```

## Limitation

This is a single-file local register with no concurrency control: two simultaneous writers can overwrite each other. It does not send pages, sync with PagerDuty or Jira, or watch alerts; an operator or another tool must open and update incidents. MTTR ignores incidents without valid timestamps, so `measured` can be smaller than `resolved`. Timestamps are stored as given and are not timezone-normalized.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
