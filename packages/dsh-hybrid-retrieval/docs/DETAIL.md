# Hybrid retrieval — detail

`dsh-hybrid-retrieval` is the suite's local, dependency-free search layer: a keyword index with BM25-style scoring, tag filters, and explanations. It intentionally stops short of embeddings so it can run offline in a Host plugin.

## Implemented

- Document normalization (`{ id, title, text, tags }`), duplicate-id handling, and malformed-document counting.
- Tokenizer with lower-casing and NFKC normalization; mixed Latin/CJK words are split into runs, and CJK runs emit characters plus adjacent bigrams.
- BM25-ish scoring with `k1 = 1.2`, `b = 0.75`, a title-frequency boost, and deterministic tie-breaking by id.
- Tag filters with `any` and `all` modes.
- `explain(result)` with score, per-term tf/idf/contribution, and tags.
- JSON index round-tripping; partial indexes are rebuilt from their documents.
- Tools `retrieval_index` and `retrieval_query`.

## Not implemented

- No embeddings, vector index, semantic recall, stemming, synonyms, or reranker.
- No incremental index update; each build re-indexes all documents.
- No query history, highlighting offsets, pagination, or UI.
- No encryption of the index file.
- No language-specific segmentation for Chinese, Japanese, or Korean.

## Files

- `lib/logic.js` — pure tokenizer, index, query, and explanation logic; covered by tests.
- `index.js` — Host plugin registration with `defineTool`.
- `.dsh-hybrid-retrieval/index.json` — default persisted index.
- `.dsh-hybrid-retrieval/docs.json` — default documents input.
