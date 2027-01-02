# dsh-permit-to-work Market Overview (EN)

## Positioning

An offline permit-to-work JSON checklist validator and approval recorder for DSH covering required fields, six high-risk work categories, required approvals, and validity windows.

## Key Workflows

- **Pre-Work Checklist Audit**: `permit_check` checks required fields, built-in example controls (`hot-work`, `confined-space`, `working-at-height`, `electrical`, `excavation`, `lifting` with EN/ZH aliases), `area-authority`/`safety` approvals, and validity windows.
- **Guarded Approval Logging**: `permit_approve` appends approvals (in place or to `outPath`) while rejecting duplicate roles, future timestamps, expired/terminal permits, and control-blocked permits.

## Explicit Boundaries

- Checklist and record-keeping helper only; not a permit-issuing system or legal/regulatory/safety approval.
- Lexical substring matching only; does not verify signatures, training records, gas readings, or user identities, and has no live EHS/MES connection.
