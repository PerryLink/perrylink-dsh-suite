# dsh-hybrid-retrieval

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local keyword retrieval tool. It builds a JSON index over `{ id, title, text, tags }` documents, ranks matches with a BM25-ish formula, and supports tag filters and per-result explanations. No embedding service, API key, or network call is involved.

## Tools

- `retrieval_index` — build and persist an index from `docsPath` or inline `docs`; returns the index path, document count, term count, average length, and skipped/duplicate counts.
- `retrieval_query` — query a persisted `indexPath` (or index `docsPath` in memory); returns `total`, `limit`, and ranked results with `id`, `title`, `tags`, `score`, `snippet`, and `matchedTerms`. Set `explain: true` to add a text explanation to each result.

## Documents and index

```json
[
  { "id": "runbook-1", "title": "Deploy guide", "text": "Release safely with rollback steps", "tags": ["ops", "deploy"] },
  { "id": "faq-2", "title": "退款政策", "text": "发票、付款与退款说明", "tags": ["finance"] }
]
```

Documents may be a JSON array, `{ "docs": [...] }`, one JSON object, or JSONL. Text is lower-cased and tokenized; CJK runs are indexed as characters plus adjacent bigrams so `中文检索` matches without a segmenter. Titles contribute twice to term frequency (a light title boost).

Filters:

```json
{ "tags": ["ops"], "tagMode": "any" }
```

`tagMode` may be `any` (default) or `all`. Tag matching is case-insensitive.

## State files

- `.dsh-hybrid-retrieval/index.json` — default index path.
- `.dsh-hybrid-retrieval/docs.json` — default docs path when `docsPath` is omitted.

The index stores the normalized documents (including full text) and term frequencies in plain JSON; it is not encrypted.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-hybrid-retrieval
```

## Limitation

This is lexical retrieval, not semantic search: there are no embeddings, vector recall, stemming, synonyms, or a reranker. CJK support is a character/bigram heuristic, not linguistic segmentation. An empty query returns no results, and the index is rebuilt in full on every `retrieval_index` call — fine for thousands of documents, not for a large corpus. Scores are comparable within one query, not across queries or indexes.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
