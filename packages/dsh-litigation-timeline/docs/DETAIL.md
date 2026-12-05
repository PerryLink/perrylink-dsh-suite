# Litigation timeline — detail

`dsh-litigation-timeline` converts dated case text into a sorted chronology, then checks its shape. Everything except file I/O is pure logic, so the extraction and gap rules are deterministic and testable.

## Implemented

- Date extraction for ISO, Chinese year-month-day, English month-first, and English day-first forms, with real calendar validation.
- Multiple dates per line, inline labels before a date, text between dates, and duplicate collapsing.
- Chronological sorting with invalid-date filtering and whitespace-normalised text.
- Consecutive-gap calculation, span, and largest gap.
- Expected-stage matching with aliases and keyword lists; matched/missing stages and coverage percentage.
- Markdown table export with pipe escaping and an empty-state line.
- CSV export with quoting and formula-injection guarding.
- `timeline_extract`, `timeline_gaps`, and `timeline_export` Host tools.

## Not implemented

- No relative dates, date ranges, deadline rules, or court-calendar arithmetic.
- No PDF/DOCX parsing; feed text or a pre-extracted timeline.
- No docket lookup, e-filing integration, or source citation linking.
- No semantic event classification beyond stage keywords.
- No persistence unless `timeline_export` is given an `outputPath`.
- No UI.

## Files

- `lib/logic.js` — pure extraction, sorting, gap analysis, and export logic.
- `test/logic.test.js` — 11 `node:test` cases.
- `index.js` — registers `timeline_extract`, `timeline_gaps`, and `timeline_export` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
- `icon.svg` — 64×64 plugin icon.
