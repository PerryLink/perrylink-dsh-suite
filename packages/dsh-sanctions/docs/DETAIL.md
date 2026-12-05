# Sanctions screening — detail

`dsh-sanctions` performs deterministic, offline name matching against a local list. The scoring is intentionally transparent so a reviewer can see why a name was flagged.

## Implemented

- Unicode NFKD normalization, diacritic removal, case folding, apostrophe removal, and punctuation-to-space tokenization.
- CJK spacing compaction (`王 小明` → `王小明`).
- Corporate-suffix equivalence (`corp`/`corporation`, `ltd`/`limited`, and similar).
- Exact, reordered-token, token-subset, and partial-overlap scores.
- Alias matching with `matchedAlias` and `matchType` on every hit.
- Configurable threshold, band counts (high/medium/low), unmatched names.
- List normalization with malformed-entry counting and list/country/alias summaries.
- `sanctions_screen` and `sanctions_list` Host tools.

## Not implemented

- No network fetch or scheduled list refresh; no bundled official list.
- No transliteration, phonetic matching, edit distance, or fuzzy spelling correction.
- No identifiers (DOB, passport, registration number), ownership, or address matching.
- No case management, disposition workflow, audit trail, or adverse-action notices.
- No UI.

## Files

- `lib/logic.js` — pure normalization, similarity, screening, and summarization logic.
- `test/logic.test.js` — 11 `node:test` cases.
- `index.js` — registers `sanctions_screen` and `sanctions_list` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
- `icon.svg` — 64×64 plugin icon.
