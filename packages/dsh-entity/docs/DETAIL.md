# Entity resolution — detail

`dsh-entity` groups records that look like the same person or organization, then merges each group into one canonical entity plus aliases.

## What is implemented

- Unicode, accent, case, punctuation, whitespace, and phone normalization.
- Token sets from name, email local part, organization, and normalized phone.
- Weighted similarity: token Jaccard for names/org/email plus exact email, phone, and name signals.
- Union-find clustering with a configurable threshold and transitive links.
- Canonical member chosen by field completeness; merged values and per-field aliases.
- Defensive handling of malformed records, duplicate ids, and unknown cluster members.

## What is not implemented

- No fuzzy edit distance, phonetic matching, transliteration, or ML embeddings.
- No country-code phone equivalence (only digit equality).
- No cross-language name matching and no blocking/indexing; every pair is compared.
- No writes back to source records; results are returned only.

## Files

- `lib/logic.js` — pure normalization, scoring, clustering, and merge logic, covered by tests.
- `index.js` — Host plugin registering `entity_resolve` and `entity_merge`.
- `.dsh-entity/records.json` — default record source.
