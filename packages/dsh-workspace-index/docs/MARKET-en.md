# dsh-workspace-index Market Listing (English)

## One-Line Positioning
A lightweight, caller-controlled local substring index plugin for DSH that builds a JSON workspace index from explicitly supplied entries and filters by text, tag, and extension.

## Target Users & Use Cases
- Security-conscious workspaces where the caller controls exactly which files and snippets enter the index without automatic disk crawling.
- Developer and documentation workflows filtering files by `text`, `tag`, `ext`, and `limit` inside agent sessions.
- Lightweight setups preferring a single inspectable `.dsh-workspace-index/index.json` file with zero external search infrastructure.

## Key Highlights
1. **Explicit Two-Tool Flow**: `index_build` normalizes paths relative to `root` and writes the JSON index; `index_query` filters saved or inline indexes cleanly.
2. **Zero Implicit Crawling**: Never walks the filesystem, reads disk files directly, follows symlinks, or runs background watchers.
3. **Transparent Scope**: Clearly scoped as a substring index (no stemming, tokenization, ranking model, or permission filtering) that should be rebuilt when files change.

## Listing Metadata Check
- Package: `dsh-workspace-index` (`0.1.3`, Apache-2.0)
- Permissions: `tools:register`, `fs:read`, `fs:write`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
