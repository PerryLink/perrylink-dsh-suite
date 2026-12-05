# Check engine — detail

`dsh-check-engine` is the shared rule engine for the PerryLink compliance family. It turns a regulation-specific checklist into a JSON pack, so adding a domain means adding data, not a new package.

## Implemented

- Regex rules: `required`, `forbidden`, `extract`, with line numbers and excerpts.
- Field rules: `required`, `min`, `max`, `equals`, `pattern`.
- Severity summary and SARIF 2.1.0.
- Built-in `tender` and `ehs` example packs.
- Custom packs from a path or directory.

## Not implemented

- No UI.
- No PDF/Office extraction (combine with `dsh-doc-parse` or `dsh-table-ingest`).
- No rule signing/version pinning yet.
- Findings are not legal conclusions.
