# dsh-hybrid-retrieval Market Overview (English)

## Positioning

A zero-dependency local lexical indexer and search plugin for DSH workspaces using BM25-ish scoring, CJK character+bigram indexing, 2× title boost, and case-insensitive tag filters.

## Key Highlights

- **Built-In CJK Indexing**: Indexes CJK runs as characters plus adjacent bigrams with no external segmenter, alongside standard Latin tokenization.
- **Persisted or On-the-Fly Search**: `retrieval_index` builds and saves `.dsh-hybrid-retrieval/index.json`; `retrieval_query` searches persisted indexes or indexes `docsPath` in memory, supporting `tagMode` (`any`/`all`) and `explain: true`.
- **Inspectable Ranked Results**: Returns `total`, `limit`, and hits with `id`, `title`, `tags`, `score`, `snippet`, and `matchedTerms`.

## Scope & Boundaries

- Ideal for offline keyword search over local knowledge bases, runbooks, and structured JSON/JSONL corpora.
- Lexical only—no embeddings, vectors, stemming, synonyms, or rerankers; persisted index files are plain unencrypted JSON.
