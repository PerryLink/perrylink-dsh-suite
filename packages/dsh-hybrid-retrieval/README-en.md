# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Local lexical indexer and search plugin for DSH using BM25-ish scoring, CJK character+bigram indexing, 2× title boost, and tag filtering.

> **Non-Affiliation Notice**: `dsh-hybrid-retrieval` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Full Index Build (`retrieval_index`)**: Builds and persists a JSON index from `docsPath` or inline `docs` (accepting JSON array, `{ "docs": [...] }`, single object, or JSONL), returning index path, doc count, term count, average length, and skipped/duplicate counts.
- **Lexical Query & Explain (`retrieval_query`)**: Queries a persisted `indexPath` or indexes `docsPath` in memory, returning `total`, `limit`, and ranked results with `id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, and optional `explain: true`.
- **BM25-ish Scoring & CJK Support**: Indexes CJK runs as individual characters plus adjacent bigrams (no external segmenter); titles are counted 2× (title boost); case-insensitive tag filtering supports `tagMode: "any"` (default) or `"all"`.
- **Plain JSON State**: Stores normalized documents and term frequencies in `.dsh-hybrid-retrieval/index.json` (unencrypted JSON) alongside `.dsh-hybrid-retrieval/docs.json`.

## Installation

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## Tools & State Files

- **`retrieval_index`**: Performs a full rebuild on every invocation and writes `.dsh-hybrid-retrieval/index.json` (or custom path).
- **`retrieval_query`**: Runs ranked lexical queries; empty queries return no results, and scores are comparable only within a single query.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.3`
- **Permissions**: `tools:register`, `fs:read`, `fs:write`

## Boundaries & License

Lexical search only—no embeddings, vectors, stemming, synonyms, or neural rerankers; the persisted index is plain unencrypted JSON. Licensed under Apache-2.0.
