# dsh-review-inbox

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local human-review queue. An agent enqueues risky work, a reviewer lists it with SLA deadlines, and every decision keeps a comment trail. The queue is a plain JSON file, so it can be inspected, diffed, and backed up like any other workspace artifact.

## Tools

- `review_enqueue` — add an item with `title`, optional `id`, `sessionId`, `risk`, `assignee`, `slaDue`, and `createdAt`; returns the stored item and queue size.
- `review_list` — filter by `status`, `assignee`, and `overdue`; returns matched items, overdue count, per-assignee grouping, and per-status totals.
- `review_decide` — record `approve`, `reject`, or `defer` with a note; appends the decision to the item's comments.

## State file

Default path: `.dsh-review/queue.json`.

```json
{
  "items": [
    {
      "id": "rev-1",
      "title": "Approve refund",
      "sessionId": "s-1",
      "risk": "high",
      "assignee": "ana",
      "slaDue": "2026-12-06T00:00:00.000Z",
      "status": "pending",
      "createdAt": "2026-12-05T10:00:00.000Z",
      "comments": []
    }
  ]
}
```

Risks are `low`, `medium`, `high`, and `critical`. Statuses are `pending`, `approved`, and `rejected`; `defer` keeps an item pending and only records a comment. An item is overdue when it is pending and its `slaDue` is before the reference time. Reusing an explicit id replaces that item in place and preserves its comments when the new item has none.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-review-inbox
```

## Limitation

This is a single-workspace JSON queue, not a multi-user workflow service. It has no authentication, assignment notifications, locking, or concurrent-writer protection, so two agents writing the same file can lose an update. There is no reviewer identity beyond the free-text `assignee` field, and comments are not signed. SLA math uses the caller-supplied clock; the plugin does not schedule reminders or escalate overdue items.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
