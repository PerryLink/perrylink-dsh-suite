# dsh-legal-hold Screenshot Storyboard

1. **Frame 1 — Create Legal Hold (`hold_create`)**
   - Show adding a hold record with `matter`, `custodians`, `sources`, and `startedAt` into `.dsh-legal-hold/holds.json`.
2. **Frame 2 — Completeness Check (`hold_check`)**
   - Show `hold_check` highlighting `missing-sources` and `invalid-startedAt` on an incomplete hold.
3. **Frame 3 — Release Hold (`hold_release`)**
   - Show idempotently releasing a hold with a timestamp and closing note.
