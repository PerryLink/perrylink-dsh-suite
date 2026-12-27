# dsh-workspace-index

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Build a compact, searchable text index of workspace files and query it by text, tag, or extension. The caller supplies the file list and text; the plugin never walks the filesystem by itself.

## Tools

- `index_build` — build an index from inline `files` or `filesPath` and write it to `indexPath`.
- `index_query` — query a saved index or an inline `index` by `{ text, tag, ext, limit }`.

## Index shape

```json
{
  "files": [
    { "path": "src/app.js", "size": 120, "tags": ["code"], "text": "export const app = 1" }
  ],
  "builtAt": "2026-01-01T00:00:00.000Z"
}
```

`index_build` accepts `{ path, size?, tags?, text? }` entries. `size` defaults to the UTF-8 byte length of `text`; duplicate paths keep the last entry; paths are made relative to `root`.

## State file

- `.dsh-workspace-index/index.json` — the default index path; override with `indexPath`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-workspace-index
```

## Limitation

This is a substring index, not a full-text search engine: no stemming, tokenization, ranking model, or permission filtering. It indexes only the text the caller provides — it does not read files, follow symlinks, exclude secrets, or watch for changes. Rebuild the index when the workspace changes. Large workspaces produce large JSON files.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
