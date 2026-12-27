# dsh-lab-notebook

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

An append-only lab notebook stored as JSONL. Entries carry an id, timestamp, title, body, tags, and attachments, so an experiment trail stays queryable and exportable instead of living in chat history.

## Tools

- `lab_add` — append one entry; tags and attachments are normalized, duplicate ids get a suffix, and the timestamp defaults to now.
- `lab_query` — filter by exact tag, free text, and an inclusive ISO date range; keeps the newest matches in chronological order.
- `lab_export` — write the whole notebook as chronological Markdown and return the content.

## Entry format

```json
{"id":"lab-1a2b3c4","ts":"2025-01-02T03:04:05.000Z","title":"Run A","body":"baseline","tags":["prep"],"attachments":["data/run-a.csv"]}
```

## State files

- `.dsh-lab/notebook.jsonl` — default notebook.
- `.dsh-lab/notebook.md` — default export path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-lab-notebook
```

## Limitation

The notebook is plain local JSONL with no locking, so concurrent hosts can interleave appends. There is no signature, access control, encryption, or attachment copying: attachment values are references only. Ids are content-derived but not guaranteed globally unique across files. Queries scan the whole file, which is fine for thousands of entries but not a database.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
