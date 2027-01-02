# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local audit fieldwork workpaper plugin for DeepSeek Harness.** Records accounts, samples, evidence, and conclusions, runs completeness, cross-index, and materiality (`material` / `materiality`) coverage checks, and exports Markdown or CSV. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Create and check a workpaper in conversation:

> Use `workpaper_create` to record an accounts-receivable workpaper with samples and evidence, then run `workpaper_check` to verify cross-indexes and materiality coverage.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `workpaper_create` | Create or save an audit workpaper | Stores accounts, samples, evidence, and conclusions locally |
| `workpaper_check` | Check completeness and coverage | Verifies required fields, evidence cross-references, and `material` / `materiality` coverage |
| `workpaper_export` | Export workpapers | Writes Markdown or CSV files to `.dsh-audit-wp/exports/` |

## Storage & Boundaries

- **Local persistence**: stores workpapers in `.dsh-audit-wp/workpapers.json` and exports under `.dsh-audit-wp/exports/`.
- **Structured checks**: detects missing fields, dangling evidence references, and insufficient materiality coverage.
- **Scope notice**: structured checklist aid only — **not** a formal audit opinion; uses an unlocked local JSON store.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, zero network calls; explicitly declares `tools:register`, `fs:read`, and `fs:write` for `.dsh-audit-wp/`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
