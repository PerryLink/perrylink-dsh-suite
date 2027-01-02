# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A lightweight local workspace substring index plugin for DSH (DeepSeek Shell) that builds a queryable JSON index from caller-supplied file entries and filters them by text, tag, and file extension.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **Build Index (`index_build`)**: Accepts inline `files` or `filesPath` containing `{ path, size?, tags?, text? }` (`size` defaults to the UTF-8 byte length of `text`, duplicate paths keep the last entry, and paths are normalized relative to `root`), writing to `.dsh-workspace-index/index.json` or a custom `indexPath`.
- **Query Index (`index_query`)**: Filters a saved index file or inline `index` object by `{ text, tag, ext, limit }`.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-workspace-index
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Permissions: `tools:register`, `fs:read`, `fs:write`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

Once built, query entries with `index_query` (for example `{ "text": "export", "ext": ".js", "limit": 20 }`).

## Local Storage & Boundaries

- **Storage**: Writes to `.dsh-workspace-index/index.json` by default, overridable via `indexPath`.
- **Boundaries**: Substring index rather than a full-text search engine (no stemming, tokenization, ranking model, or permission filtering); indexes only caller-supplied text and never walks the filesystem, reads arbitrary files, follows symlinks, excludes secrets, or watches for changes; rebuild after workspace updates, and note that large workspaces produce large JSON files.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0
