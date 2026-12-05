# Context atlas — detail

`dsh-context-atlas` is a read-only diagnostic for one transcript. It estimates cost, finds repeated text, and points at the largest sections so a caller can decide what to trim.

## Implemented

- `chars / 4` token estimate for messages and events.
- Per-role totals with chars, tokens, and message counts.
- Markdown-heading sections, including preamble buckets and role/event fallbacks.
- Whitespace-normalized duplicate paragraph detection with repeat counts.
- Compaction-event detection from event types.
- At least three recommendations, including duplicate waste, dominant sections, event share, and large-context advice.
- Defensive handling of missing fields and block content.

## Not implemented

- No model-specific tokenizer.
- No semantic near-duplicate detection.
- No transcript rewriting, compaction, or pruning.
- No cost or latency model.
- No UI.

## Files

- `lib/logic.js` — pure atlas logic, covered by tests.
- `index.js` — DSH Host plugin using `defineTool`.
- `README.md` — input format and limitations.
