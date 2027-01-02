# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Deterministic file-level SBOM generator and SHA-256 verifier for DSH plugin directories (version `0.1.3`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any supply-chain signing platform.

## What It Does

`dsh-plugin-sbom` uses no hardcoded state path (`outPath` is caller-chosen, e.g. `.dsh-sbom/<plugin-name>.json`) and registers two tools:

- `sbom_generate`: Hashes every regular file in `pluginDir` (excluding `node_modules`, `.git`, `.hg`, `.svn`, and symlinks), emits a deterministic `DSH-Plugin-SBOM` (`specVersion: "1.0"`) with `rootHash`, declared `dependencies`, and sorted `components` (no timestamp; missing license becomes `NOASSERTION`), and optionally writes to `outPath`.
- `sbom_verify`: Compares `pluginDir` against an inline `sbom` or `sbomPath` and returns `missing`, `changed` (`{ name, expected, actual }`), `extra`, and `verified` (ignoring the SBOM file itself if located inside `pluginDir`).

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Generate a deterministic file-level SBOM for a plugin directory with `sbom_generate`.
2. Check for missing, modified, or extra files later with `sbom_verify`.

## Boundaries & Limitations

- File-level and unsigned only; excludes `node_modules`, VCS folders, and symlinks, and does not resolve/hash dependency contents or scan vulnerabilities.
- `sbom_verify` checks component names and SHA-256 hashes only (detects accidental drift, not a determined attacker); no signatures, PKI, transparency log, or UI.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
