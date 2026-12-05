# Workspace index — detail

`dsh-workspace-index` turns a caller-supplied file list into a deterministic JSON index and answers substring queries over it.

## Implemented

- `buildIndex(root, files, options)`: path relativization (`/`, `\`, root prefix), sorting, duplicate-path last-wins, size fallback, tag dedupe, optional fixed `builtAt`.
- `queryIndex(index, query)`: case-insensitive text search over path and body, exact case-insensitive tag filter, extension filter, AND semantics, scoring (path hits weigh double), excerpt, total/limit.
- `summarizeIndex(index)`: Markdown overview with file count, total size, extension counts, and tag counts.
- Tools: `index_build`, `index_query`.
- Default index: `.dsh-workspace-index/index.json`.

## Not implemented

- No filesystem walk, ignore rules, binary detection, or symlink handling.
- No tokenizer, stemming, fuzzy matching, phrase search, or vector search.
- No incremental updates, watchers, compression, or access control.
- Text is stored verbatim, so the caller must exclude secrets before indexing.

## Files

- `lib/logic.js` — pure index build/query/summary logic.
- `index.js` — Host plugin registration with `defineTool`.
- `test/logic.test.js` — `node:test` coverage for the pure logic.
