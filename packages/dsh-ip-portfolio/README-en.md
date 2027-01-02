# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Local IP portfolio register for DSH: track patents, trademarks, and copyrights, check completeness and renewal windows, and export Markdown or CSV reports.

> **Non-Affiliation Notice**: `dsh-ip-portfolio` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Add Assets (`ip_add`)**: Appends `patent`, `trademark`, or `copyright` assets to the portfolio; auto-generates `id` when omitted and suffixes duplicates; `status` supports `draft`, `pending`, `active` (default), `expired`, `abandoned`, and `renewed`.
- **Completeness & Renewal Check (`ip_check`)**: Flags missing fields, invalid dates, date-order errors, expired assets, upcoming renewals within a configurable window, and missing renewal dates.
- **Markdown & CSV Export (`ip_report`)**: Renders the portfolio as Markdown or CSV, writing to disk only when `outPath` is supplied.
- **Plain JSON Register**: Defaults to `.dsh-ip/portfolio.json` (`{ "assets": [...] }`), overridable via `portfolioPath`.

## Installation

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

## Tools & State Files

- **`ip_add` / `ip_check` / `ip_report`**: Read and update `.dsh-ip/portfolio.json` and optionally export Markdown or CSV reports to `outPath`.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.3`
- **Permissions**: `tools:register`, `fs:read`, `fs:write`

## Boundaries & License

Portfolio register and reminder aid only, not legal advice. Does not search official registries, verify ownership, or file renewals; always confirm every deadline with the relevant patent, trademark, or copyright office. Licensed under Apache-2.0.
