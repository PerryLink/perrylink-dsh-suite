# dsh-audit-stream

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

An append-only JSONL audit stream in which each record commits to the previous one with SHA-256. Any edit, reorder, or missing link in the middle of the file changes a hash and is reported by `audit_tail` or `audit_export`.

## Record format

```json
{
  "seq": 1,
  "ts": "2026-12-05T12:00:00.000Z",
  "type": "access",
  "actor": "alice",
  "action": "read",
  "target": "doc:1",
  "detail": { "id": 1 },
  "prevHash": "0000000000000000000000000000000000000000000000000000000000000000",
  "hash": "<sha256 of the canonical record fields>"
}
```

`hash` is SHA-256 over canonical JSON of `seq`, `ts`, `type`, `actor`, `action`, `target`, `detail`, and `prevHash`. The first record uses 64 zeros as `prevHash`.

## Tools

- `audit_append` — append one event and return `seq`, `hash`, `prevHash`, `count`, `chainValid`, and `lastHash`.
- `audit_tail` — return the newest records plus `chainValid`, `count`, `lastHash`, and the list of detected problems.
- `audit_export` — export as JSONL or simple CEF with the same chain summary.

## State file

Default path: `.dsh-audit/stream.jsonl`. Each tool accepts `streamPath` to use another file.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-audit-stream
```

## Limitation

The chain is tamper-evident, not tamper-proof. There is no signature, remote anchoring, or write-once storage, so an attacker who can rewrite the whole file can also recompute every hash. Deleting a suffix is invisible to a pure hash chain; only deletion at the head is caught by the `seq` and genesis checks. Appends are not locked, so concurrent writers can interleave or lose records. The CEF output is a simple mapping for SIEM import, not a certified CEF implementation.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
