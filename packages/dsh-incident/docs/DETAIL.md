# Incident register — detail

`dsh-incident` keeps a local record of production incidents and turns it into a report: what happened, when, what fixed it, and how long resolution took.

## What is implemented

- Incident creation with generated (`INC-N`) or explicit ids, severity and status aliases, initial timeline, and actions.
- Incident updates by id: severity/status/title/root cause/timestamps replaced, timeline and actions appended.
- Resolution bookkeeping: `resolvedAt` is filled when status becomes `resolved` and cleared when reopened.
- Defensive normalization: non-object incidents dropped, unknown fields ignored, timeline strings accepted, actions accept strings or `{ text }` objects.
- Summary counts by severity and status, overall MTTR, and MTTR per severity.
- Markdown report for one incident or the whole register, with summary, severity table, incident table, and open-incident details.
- Optional Markdown file output with a temporary file and rename.

## What is not implemented

- No paging, alerting, or third-party sync (PagerDuty, Jira, Slack).
- No concurrent-write locking or version history.
- No timezone normalization or duration parsing beyond ISO-8601 `Date.parse`.
- No SLA targets, escalation policies, or postmortem templates.
- No UI beyond the tool output.

## MTTR rule

`mttrMs` is the mean of `resolvedAt - startedAt` for incidents whose status is `resolved` and whose timestamps parse (`startedAt` falls back to `detectedAt`). Incidents with invalid or reversed timestamps increment `resolved` but not `measured`.

## Files

- `lib/logic.js` — pure normalization, open/update, summary, report, and sorting logic, covered by tests.
- `index.js` — DSH Host plugin registration using `defineTool`, JSON state I/O, and optional Markdown output.
- `test/logic.test.js` — `node:test` coverage of normalization, open/update flows, aliases, MTTR, reports, and malformed input.
- `.dsh-incident/incidents.json` — default state path.
