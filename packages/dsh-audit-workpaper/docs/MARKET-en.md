# dsh-audit-workpaper Market Detail (English)

## What It Solves
Track audit fieldwork accounts, samples, evidence, and conclusions locally, verify completeness, cross-references, and materiality coverage, and export clean Markdown or CSV workpapers.

## Core Tools
- `workpaper_create`: create and persist structured audit workpapers.
- `workpaper_check`: verify completeness, evidence cross-references, and `material` / `materiality` coverage.
- `workpaper_export`: export workpapers as Markdown or CSV.

## Security & Scope
Pure Host-only, storing files under `.dsh-audit-wp/` with explicit `fs:read` and `fs:write`. Structured checklist aid only—not a formal audit opinion.
