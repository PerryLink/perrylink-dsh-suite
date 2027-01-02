# dsh-litigation-timeline Market Overview (EN)

## Positioning

Extract chronological case timelines from raw notes or text files, audit stage coverage and calendar-day gaps, and export Markdown or formula-safe CSV in DSH.

## Key Workflows

- **Multi-Format Date Extraction**: `timeline_extract` parses `2026-01-02`, `2026年1月2日`, `Jan 2, 2026`, and `2 January 2026`, skipping invalid dates and splitting multi-date lines.
- **Gap & Stage Audit**: `timeline_gaps` computes consecutive and largest gaps alongside matched/missing stage coverage (`filing`, `service`, `answer`, `discovery`, `trial`, `judgment` + Chinese aliases).
- **Safe Export**: `timeline_export` produces `md` or `csv` (writing only when `outputPath` is provided) with formula-injection protection on CSV cells.

## Explicit Boundaries

- Line-oriented, explicit-date drafting aid only; not legal advice or an official court docket.
- No relative dates, ranges, or legal deadline rules; keyword-based stage matching and calendar-day gaps only.
