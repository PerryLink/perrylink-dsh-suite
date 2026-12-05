# Task handoff — detail

`dsh-task-handoff` keeps a small local ledger of structured handoffs so work can move between agents without losing context.

## Implemented

- `createHandoff(input)`: normalization, deterministic id generation, context arrays, pending/accepted status.
- `acceptHandoff(handoff, input)`: acceptance stamp, explicit acceptor, idempotent re-accept.
- `normalizeStore(input)`: `{ version, handoffs }` or a bare array, duplicate ids keep the last record.
- `listHandoffs(store, options)`: status/sender/recipient/text filters, newest-first sort, capped limit.
- `summarizeHandoff(handoff)`: Markdown summary with status and every context section.
- Tools: `handoff_create`, `handoff_accept`, `handoff_list`.
- Default store: `.dsh-handoff/handoffs.json`.

## Not implemented

- No delivery notification, inbox polling, or background watcher.
- No cross-machine sync, locking, signatures, or access control.
- No handoff graph, task dependencies, or automatic status expiry.
- Markdown is for humans and agents to read; it is not a machine schema.

## Files

- `lib/logic.js` — pure handoff logic.
- `index.js` — Host plugin registration with `defineTool`.
- `test/logic.test.js` — `node:test` coverage for the pure logic.
