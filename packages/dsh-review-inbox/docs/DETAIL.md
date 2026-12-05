# Review inbox — detail

`dsh-review-inbox` is the human hand-off point in the suite: automated agents enqueue work that needs a person, and the reviewer works a risk- and SLA-sorted queue.

## Implemented

- Queue normalization with defensive defaults for malformed items.
- Append, duplicate-id replacement, and comment-preserving updates.
- Risk/assignee/SLA filtering plus risk-then-deadline sorting.
- Overdue detection for pending items and overdue counts per assignee.
- Approve, reject, and defer decisions with an append-only comment trail.
- JSON state writes through a temporary file and rename.

## Not implemented

- No reviewer authentication, roles, or signed decisions.
- No file locking; concurrent writers can overwrite each other.
- No notifications, reminders, or escalation jobs.
- No comments API beyond the note attached to a decision.
- No UI.

## Files

- `lib/logic.js` — pure queue logic, covered by tests.
- `index.js` — DSH Host plugin using `defineTool` and local JSON helpers.
- `.dsh-review/queue.json` — default queue path.
