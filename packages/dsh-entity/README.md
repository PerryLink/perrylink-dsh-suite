# dsh-entity

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Entity resolution for small record sets: normalize names, emails, phones, and organizations, cluster likely duplicates with a token/Jaccard threshold, then merge each cluster into a canonical entity with aliases.

## Tools

- `entity_resolve` — read `records`/`recordsPath`, score every pair, and return clusters plus matched links. `threshold` defaults to `0.7`.
- `entity_merge` — take `clusters` (usually from `entity_resolve`) plus the same records and return canonical entities, aliases, and unmatched ids.

## Record format

```json
[
  { "id": "r1", "name": "Alice Smith", "email": "alice@example.com", "phone": "+1 555 0100", "org": "Acme Labs" },
  { "id": "r2", "name": "A. Smith", "email": "alice@example.com", "phone": "5550100", "org": "Acme" }
]
```

The default file is `.dsh-entity/records.json`; it can be a bare array or `{ "records": [...] }`.

## Matching

Exact email gives a score of at least `0.95`, exact phone `0.85`, and an exact normalized name `0.80`. Otherwise the score is weighted token Jaccard over names (`0.7`), organizations (`0.2`), and email local parts (`0.1`). Links at or above the threshold are merged transitively.

## State files

- `.dsh-entity/records.json` — default record source for both tools.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-entity
```

## Limitation

This release uses deterministic lexical matching only. It does not handle typos with edit distance, pinyin/transliteration, nicknames, or country-code phone equivalence. Common names and shared emails or phones can over-merge at the default threshold, so review clusters before merging. Every pair is compared, so very large record sets are slow. It never edits the source records.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
