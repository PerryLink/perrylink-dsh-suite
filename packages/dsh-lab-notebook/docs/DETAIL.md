# Lab notebook — detail

`dsh-lab-notebook` is a small, append-only journal for research runs. It stays deliberately plain: one JSONL line per entry, no database, no index.

## Implemented

- `addEntry(entries, entry, now)` — immutable append with title validation, ISO timestamp normalization, content-derived ids, duplicate-id suffixes, tag normalization (string or array, case-insensitive de-duplication), and attachment de-duplication.
- `queryEntries(entries, { tag, text, from, to })` — exact tag match, case-insensitive free text over title/body/tags/attachments, inclusive date range, chronological sorting, malformed-entry filtering.
- `exportMarkdown(entries)` — chronological Markdown with metadata, bodies, tags, and attachments.
- `lab_add`, `lab_query`, `lab_export` Host tools with configurable paths.

## Not implemented

- No edit or delete operation (append-only by design).
- No full-text index, pagination, or attachments storage.
- No file locking, signing, or encryption.
- No UI.

## Files

- `lib/logic.js` — pure notebook logic, covered by tests.
- `index.js` — DSH Host plugin registration and JSONL adapter.
- `test/logic.test.js` — node:test coverage.
- `.dsh-lab/notebook.jsonl` — default state path.
- `.dsh-lab/notebook.md` — default export path.
