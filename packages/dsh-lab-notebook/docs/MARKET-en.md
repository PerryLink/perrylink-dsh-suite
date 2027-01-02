# dsh-lab-notebook Market Overview (EN)

## Positioning

A lightweight local JSONL lab notebook (`.dsh-lab/notebook.jsonl`) for DSH with structured entry logging, filtered queries, and chronological Markdown export.

## Key Workflows

- **Append-Only Experiment Logging**: Record `{ id, ts, title, body, tags, attachments }` with `lab_add`, including tag/attachment normalization, duplicate ID suffixing, and automatic timestamps.
- **Fast Local Querying**: Filter by exact tag, free text, and inclusive ISO date range with `lab_query`, returning newest matches in chronological order.
- **One-Step Markdown Export**: Generate `.dsh-lab/notebook.md` and receive the full chronological Markdown via `lab_export`.

## Explicit Boundaries

- Plain local JSONL with no file locking (concurrent host writes can interleave).
- No digital signatures, encryption, access control, or attachment copying (path references only); whole-file scan on query.
