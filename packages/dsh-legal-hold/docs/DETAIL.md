# Legal hold — detail

`dsh-legal-hold` is a small local register for legal-hold matters and a completeness checker. It records facts; it does not enforce preservation.

## Implemented

- `createHold(input)`: normalization, deterministic id, custodian/source dedupe, active/released status, notes.
- `checkHold(hold)`: missing matter, custodians, sources, start date; invalid start date; invalid input.
- `releaseHold(hold, input)`: release time, appended note, idempotent re-release.
- `normalizeStore(input)`: `{ version, holds }` or a bare array, duplicate ids keep the last record.
- `listHolds(store, options)`: status/matter/custodian filters, newest-first sort, capped limit.
- Tools: `hold_create`, `hold_check`, `hold_release`.
- Default store: `.dsh-legal-hold/holds.json`.

## Not implemented

- No legal advice, jurisdiction logic, or matter approval workflow.
- No custodian notification, data collection, source verification, or preservation proof.
- No ACL, signing, tamper evidence, locking, or cross-machine sync.
- No retention schedule or automatic expiry.

## Files

- `lib/logic.js` — pure hold logic.
- `index.js` — Host plugin registration with `defineTool`.
- `test/logic.test.js` — `node:test` coverage for the pure logic.
