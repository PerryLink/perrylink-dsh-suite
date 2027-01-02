# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Normalized profile export, diff-aware import, and schema validation for DSH profile files. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`, `fs:read`, `fs:write`
- **License**: Apache-2.0

## Why This Plugin

Copying DSH profile JSON across machines or environments by hand can silently overwrite pinned plugin versions or drop config changes. `dsh-profile-migrate` normalizes profiles into a canonical `version: 1` snapshot, diffs imports into clear categories before writing, and preserves conflicting versions for human review.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `profile_export` | Normalizes and validates a profile snapshot | Accepts `input` or `inputPath` plus optional `outPath`; outputs normalized `{ version: 1, plugins: [...], settings: {} }` and optionally writes `outPath` |
| `profile_import` | Diffs an exported profile against a current profile and optionally merges | Accepts `exported`/`exportPath` and `current`/`currentPath`; returns `added`, `removed`, `changed`, `conflict`, `unchanged`; writes merged output to `currentPath` only when `dryRun: false` and `currentPath` is provided |
| `profile_check` | Validates profile structure | Accepts a profile object or file path; returns `{ path, message }` validation errors |

Diff semantics: `changed` means same plugin name and version with different `enabled` or `config`; `conflict` means same plugin name with two different known versions (the current version is kept until a human resolves it).

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## Quick Start & Configuration

1. **Validate and export**: Run `profile_check` on your source file, then call `profile_export` with `inputPath` and `outPath` to produce a normalized snapshot.
2. **Preview before writing**: Run `profile_import` against `exportPath` and `currentPath` (dry-run by default), inspect `added`, `changed`, and `conflict`, and pass `dryRun: false` only when ready to write `currentPath`.

No global configuration file is required; only caller-supplied paths are read or written.

## Boundaries, Safety & Docs

- **Caller-supplied paths only**: Does not read or write DSH's live profile store, download or install plugins, resolve `settings` conflicts, or roll back writes.
- **Conflict preservation**: Version conflicts always keep the current version so manual review is required.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
