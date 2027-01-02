# dsh-profile-migrate Market Overview (English)

## Positioning

A normalized export, diff-aware import, and schema validation plugin for DSH profile files that keeps cross-environment migrations transparent and safe from accidental overwrites.

## Problem & Value

- **Risky manual copies**: Overwriting profile JSON by hand can clobber pinned versions or silently discard local plugin toggles and config.
- **Late validation errors**: Inconsistent profile shapes often fail only after deployment.
- **How this plugin helps**: `profile_export` normalizes profiles into `{ version: 1, plugins: [...], settings: {} }`, `profile_check` reports `{ path, message }` errors, and `profile_import` previews `added`, `removed`, `changed`, `conflict`, and `unchanged` items—preserving the current version on conflicts and writing only when `dryRun: false` and `currentPath` are explicitly supplied.

## Key Scenarios

1. **Workstation onboarding**: Export a normalized team profile and dry-run `profile_import` before merging on a new machine.
2. **Pre-release config review**: Validate files with `profile_check` and inspect `changed` vs `conflict` diffs before rollout.
3. **Controlled version transitions**: Keep conflicting plugin versions untouched until reviewed by an operator.

## Explicit Boundaries

- Operates strictly on caller-supplied file paths; does not read or write DSH's live profile store.
- Does not download plugins, resolve `settings` conflicts, or roll back writes.
