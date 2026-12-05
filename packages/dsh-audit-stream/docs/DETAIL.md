# Audit stream — detail

`dsh-audit-stream` records agent actions in an append-only JSONL file and makes local tampering visible through a SHA-256 hash chain.

## Implemented

- Hash-chained append with canonical JSON hashing and a genesis `prevHash`.
- Full-chain verification: sequence, previous hash, record hash, and malformed lines.
- Tail reading with a clamped limit.
- JSONL and simple CEF export.
- Chain summary (`chainValid`, `count`, `lastHash`, `problems`) on every tool result.
- Defensive handling of malformed streams and events.

## Not implemented

- No signing, remote timestamping, or anchor records.
- No detection of truncation at the end of the stream.
- No file locking or multi-writer coordination.
- No rotation, retention policy, or compression.
- No UI.

## Files

- `lib/logic.js` — pure hashing, chain, tail, and CEF logic, covered by tests.
- `index.js` — DSH Host plugin using `defineTool` and local JSONL helpers.
- `.dsh-audit/stream.jsonl` — default stream path.
