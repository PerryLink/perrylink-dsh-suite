# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Date-driven litigation timeline extraction, stage gap analysis, and Markdown/CSV export plugin for DSH (version `0.1.3`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any court docket system.

## What It Does

`dsh-litigation-timeline` writes no state by default (only writing when `outputPath` is provided) and registers three tools:

- `timeline_extract`: Scans `text` or `textPath` and returns chronologically sorted `{ date, text, raw, line, index }` events; parses `2026-01-02`, `2026年1月2日`, `Jan 2, 2026`, and `2 January 2026`, skips invalid calendar dates such as `2026-02-30`, and splits lines containing multiple dates into separate events.
- `timeline_gaps`: Analyzes `timeline`/`timelinePath` with optional `stages`, returning consecutive gaps, largest gap, matched/missing stages, and stage coverage (default stages: `filing`, `service`, `answer`, `discovery`, `trial`, `judgment` with Chinese aliases).
- `timeline_export`: Formats `md` or `csv`; writes to disk only when `outputPath` is supplied (creating parent directories) and guards formula-leading CSV cells with a leading `'`.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Run `timeline_extract` on case notes or a text file to pull dated events.
2. Run `timeline_gaps` to inspect consecutive gaps and stage coverage.
3. Run `timeline_export` to produce Markdown or formula-safe CSV output.

## Boundaries & Disclaimer

- Line-oriented, explicit-date drafting aid only; not legal advice or an official court docket.
- Does not parse relative dates, date ranges, or legal deadline rules; stage detection is keyword-based and gaps are calendar days only.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
