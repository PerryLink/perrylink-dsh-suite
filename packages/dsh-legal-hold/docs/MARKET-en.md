# dsh-legal-hold Market Overview (EN)

## Positioning

A local JSON ledger (`.dsh-legal-hold/holds.json`) for recording legal holds, checking record completeness, and logging idempotent releases in DSH.

## Key Workflows

- **Hold Registration**: Create `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` entries with `hold_create`.
- **Completeness Audit**: Check inline, single-ID, or full-store records with `hold_check` for missing required fields or invalid `startedAt` values.
- **Idempotent Release**: Log release timestamps and optional notes with `hold_release`.

## Explicit Boundaries

- Record-keeping aid only; not legal advice or an evidence-preservation system.
- Does not place holds, notify custodians, freeze data, or provide file locking or tamper-evident audit trails.
