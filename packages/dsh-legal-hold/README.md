# dsh-legal-hold

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Keep a local register of legal-hold matters: who must preserve data, which sources are in scope, when the hold started, and when it was released. A completeness check flags holds that are missing custodians, sources, or dates.

## Tools

- `hold_create` — create a hold and append it to the store.
- `hold_check` — check one inline hold, one stored hold by id, or every stored hold.
- `hold_release` — release a stored hold with a release time and optional note; idempotent.

## Hold shape

```json
{
  "id": "lh-1a2b3c4d5e",
  "matter": "Case 2026-001",
  "custodians": ["alice", "bob"],
  "sources": ["email", "sharepoint:legal"],
  "startedAt": "2026-01-01T00:00:00.000Z",
  "releasedAt": null,
  "status": "active",
  "notes": "Preserve all correspondence."
}
```

`hold_check` reports `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt`, and `invalid-startedAt`.

## State file

- `.dsh-legal-hold/holds.json` — `{ "version": 1, "holds": [] }`. Override with the `path` parameter.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-legal-hold
```

## Limitation

This is a record-keeping aid, not legal advice and not an evidence-preservation system. It does not place holds on any system, notify custodians, collect or freeze data, verify that a source exists, or prove that preservation happened. It stores plain JSON with no locking or audit trail; a real legal hold still needs approval from counsel and the systems that actually hold the data.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
