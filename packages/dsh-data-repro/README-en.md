# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Hash-pinned data and code reproducibility manifest plugin for DeepSeek Harness.** Pins analysis inputs with per-file SHA-256 hashes, environment metadata, and commands into a manifest, then checks for drift: missing files, changed hashes, and extra files. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-data-repro
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

Trigger packing and drift checks in conversation, for example:

> Use `repro_pack` on `./analysis` to generate a SHA-256 manifest, then run `repro_check` before publishing to catch missing, changed, or extra files.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `repro_pack` | Pin directory or file list into a hashed manifest | Inputs `dir` (or explicit `files`), optional manifest path and report flag; writes `{ files, env, commands }` with SHA-256 per file and optional Markdown report |
| `repro_check` | Compare manifest against current directory | Inputs `manifestPath` or inline `manifest`; returns `missing`, `changed`, `extra`, and a strict `ok` boolean |

## Manifest, State & Boundaries

- **Path rules & exclusions**: Paths are relative, sorted, and forward-slash normalized. Directory walks skip `.git`, `node_modules`, and `.dsh-*` state dirs, stopping at `maxFiles` (`5000` default) and reporting `truncated`.
- **State file**: Default manifest path is `.dsh-repro/manifest.json`; all paths are tool parameters so a workspace can maintain multiple manifests.
- **Scope notice**: Input-integrity check only — **not** a full reproducibility proof. Does not capture OS packages, container images, database snapshots, random seeds, or external responses, and never executes commands. Because `extra` is strict, exclude generated outputs via a narrower `dir` or explicit `files`.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
