# dsh-ip-portfolio Market Overview (EN)

## Positioning

A local JSON register (`.dsh-ip/portfolio.json`) for tracking patents, trademarks, and copyrights in DSH, with built-in renewal checks and Markdown/CSV reporting.

## Key Workflows

- **Lightweight IP Register**: Record `patent`, `trademark`, and `copyright` entries via `ip_add` with automatic unique ID generation and lifecycle status (`draft`, `pending`, `active`, `expired`, `abandoned`, `renewed`).
- **Renewal & Hygiene Checks**: Run `ip_check` to surface missing fields, invalid dates, out-of-order dates, expired assets, renewals due within a configurable window, and missing renewal dates.
- **Portable Reporting**: Export Markdown or CSV summaries via `ip_report`, optionally writing to `outPath`.

## Explicit Boundaries

- Local register and reminder aid only; not legal advice.
- Does not query official IP registries, verify ownership, or file renewals.
