# dsh-task-handoff

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Record structured task handoffs between agents (or people): what the task is, who sends it, who receives it, what is done, what is pending, which files matter, and which decisions must be honored. Handoffs can be accepted and rendered as Markdown.

## Tools

- `handoff_create` — create a handoff and append it to the store.
- `handoff_accept` — mark a handoff accepted with an acceptor and timestamp; idempotent.
- `handoff_list` — list handoffs newest first, filtered by `status`, `to`, `from`, or `q`.

## Handoff shape

```json
{
  "id": "ho-1a2b3c4d5e",
  "task": "Finish the parser",
  "from": "planner",
  "to": "builder",
  "context": {
    "goal": "Ship a green parser test suite.",
    "done": ["API sketch"],
    "pending": ["Implement lexer"],
    "files": ["src/parser.js"],
    "decisions": ["No new dependencies"]
  },
  "createdAt": "2026-01-01T00:00:00.000Z",
  "status": "pending"
}
```

Accepted handoffs also carry `acceptedAt` and `acceptedBy`.

## State file

- `.dsh-handoff/handoffs.json` — `{ "version": 1, "handoffs": [] }`. Override with the `path` parameter.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-task-handoff
```

## Limitation

This is a local coordination record, not a message bus: it does not notify the receiving agent, enforce that the receiver reads the handoff, or sync between machines. The store is plain JSON with no locking, so concurrent writers can overwrite each other. A handoff is only as complete as the caller makes it.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
