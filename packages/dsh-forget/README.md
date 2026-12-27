# dsh-forget

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A small retention planner for JSON records. Rules match on record `type` and age, then choose `delete`, `redact`, or `keep`. Planning is read-only and applying defaults to a dry run, so the first pass cannot destroy data by accident.

## Tools

- `forget_plan` — read records and rules and return per-record decisions (`action` is `delete`, `redact`, or `keep`) with counts, ages, and matched rule ids. Read-only.
- `forget_apply` — compute the same plan and return a preview. `dryRun` defaults to **true**; with `dryRun: false` it writes the resulting records to `outputPath` and refuses to overwrite the source records file.

## Rules

```json
{
  "rules": [
    { "id": "keep-pinned", "match": { "type": "pinned" }, "action": "keep" },
    { "id": "delete-old-notes", "match": { "type": "note", "olderThanDays": 30 }, "action": "delete" },
    { "id": "redact-old-logs", "match": { "type": "log", "olderThanDays": 7 }, "action": "redact" }
  ]
}
```

- Rules are evaluated in order and **the first match wins**, so a `keep` rule can exempt records from a later delete rule.
- `match.type` accepts a string or an array of strings; omit it to match every type.
- `olderThanDays` uses `>=` against `now`. Records without a parseable timestamp never match an age rule; `ageDays` is `-1` for them.
- Redaction keeps metadata (`id`, `type`, timestamp, tags, tenant) and replaces every other field with `[REDACTED]`, recording `redactedFields`.

## Records

A records file may be a JSON array, `{ "records": [...] }`, one JSON object, or JSONL. Each record needs an `id` and a timestamp (`ts`, `timestamp`, `createdAt`, or `time`) plus a `type` for matching.

## State files

- `.dsh-forget/rules.json` — default rules.
- `.dsh-forget/records.json` — default records input.
- `.dsh-forget/records.applied.json` — default output for `dryRun: false`.

Only the applied output is written; source records are never modified.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-forget
```

## Limitation

This is a record transformer, not a secure erasure tool. It cannot guarantee physical deletion from backups, journals, filesystem snapshots, or logs written by other tools. Redaction only rewrites the JSON fields in the output file; it does not prove that the original data is unrecoverable. Timestamp parsing follows JavaScript `Date.parse` and assumes the trace's timestamps are meaningful.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
