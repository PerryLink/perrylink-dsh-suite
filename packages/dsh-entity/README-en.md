# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lightweight entity resolution and deduplication plugin for DeepSeek Harness.** Normalizes names, emails, phones, and organizations, clusters likely duplicates with weighted token Jaccard scoring, and merges each cluster into a canonical entity with aliases. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-entity
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-entity
```

Trigger clustering and merging in conversation, for example:

> Use `entity_resolve` on `.dsh-entity/records.json` (`threshold: 0.7`) to find duplicate clusters, then run `entity_merge` to produce canonical entities and aliases.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-entity
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `entity_resolve` | Pairwise score and cluster duplicate records | Inputs `records`/`recordsPath` (default `.dsh-entity/records.json`) and optional `threshold` (default `0.7`); returns `clusters` and matched links |
| `entity_merge` | Merge each cluster into one canonical entity | Inputs `clusters` and records; returns canonical entities, aliases, and unmatched IDs |

## Matching Rules & Boundaries

- **Scoring & transitive links**: Exact email ≥ `0.95`, exact phone `0.85`, exact normalized name `0.80`; otherwise weighted token Jaccard over name (`0.7`), org (`0.2`), and email local part (`0.1`), merged transitively at or above `threshold`.
- **Default input**: Accepts a bare array or `{ "records": [...] }` from `.dsh-entity/records.json` and never modifies source records.
- **Scope notice**: Deterministic lexical matching only — **does not** handle edit-distance typos, pinyin/transliteration, nicknames, or country-code phone equivalence. Common names or shared contact details can over-merge, and pairwise comparison is intended for small record sets. Review clusters before merging.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
