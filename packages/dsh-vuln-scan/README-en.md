# dsh-vuln-scan

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A fully offline, read-only dependency advisory matcher for DSH (DeepSeek Shell) that checks explicitly supplied dependency lists against a local advisory JSON database and summarizes findings by severity.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **Offline Dependency Scan (`vuln_scan`)**: Scans inline `deps` or `depsPath` against `.dsh-vuln/advisories.json` (or custom `dbPath`), returning matched findings, severity counts, highest severity, and packages with the most advisories.
- **Inspect Advisory DB (`vuln_db`)**: Lists entries from the local advisory database with optional exact package-name filtering and `limit`.
- **Flexible Inputs & Simple Comparators**: Accepts `[{ name, version }]`, `["name@version"]`, `package.json`-shaped `{ dependencies, devDependencies, optionalDependencies }`, or a plain name-to-version map; supports `*`, exact versions, and numeric-segment comparators `<=`, `>=`, `<`, `>`, `=`.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-vuln-scan
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-vuln-scan
```

Permissions: `tools:register`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "vuln_scan",
  "arguments": {
    "depsPath": "package.json",
    "dbPath": ".dsh-vuln/advisories.json"
  }
}
```

Inspect available rules first with `vuln_db`, then run `vuln_scan` to match your dependency list offline.

## Inputs & Boundaries

- **Read-Only Optional DB**: Reads `.dsh-vuln/advisories.json` by default (a missing file is treated as an empty DB with 0 findings and no error) and writes nothing to disk.
- **Boundaries**: Completely offline—never fetches OSV or npm feeds; local matcher only; does not interpret `~`, `^`, `||`, or npm range sets; does not resolve transitive dependencies, lockfiles, peer dependencies, or aliases, nor verify advisory accuracy; not a substitute for `npm audit` or OSV-Scanner.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0
