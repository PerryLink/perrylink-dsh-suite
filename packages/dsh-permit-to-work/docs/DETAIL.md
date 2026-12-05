# Permit to work — detail

`dsh-permit-to-work` is a stateless checklist and a local approval ledger. It deliberately keeps the high-risk control sets and approval roles in data so a site can review them before use.

## Implemented

- Required-field and array checks with per-field findings.
- Built-in high-risk control sets for hot work, confined space, working at height, electrical work, excavation, and lifting, with English and Chinese aliases.
- Required area-authority and safety approvals, alias matching, duplicate-role detection, and approval-time validation.
- Validity handling: invalid dates, reversed periods, not-yet-valid, active, and expired, with a `ready` / `pending` / `expired` / `blocked` / `cancelled` / `closed` / `invalid` decision.
- Status validation for draft, pending, approved, active, suspended, closed, and cancelled.
- `approvePermit`: immutable update, duplicate/future/expired/terminal/blocked rejection, and automatic `approved` status when a pending permit becomes complete.
- `summarizePermits`: decision, type, status, and phase counts; severity totals; expiring-soon count; per-permit rows.
- `permit_check` and `permit_approve` Host tools.

## Not implemented

- No permit creation UI, workflow engine, notification, or e-signature.
- No authentication or verification of the person named in an approval.
- No jurisdiction-specific rules, gas-meter readings, isolation certificates, attachments, or training records.
- No live EHS/MES/access-control integration and no network I/O.
- No audit trail beyond the approvals array in the permit file.
- No PDF/DOCX rendering.

## Files

- `lib/logic.js` — pure checks, approval, and summary (`checkPermit`, `approvePermit`, `summarizePermits`, `HIGH_RISK_CONTROLS`, `REQUIRED_APPROVALS`).
- `test/logic.test.js` — ten `node:test` cases.
- `index.js` — registers `permit_check` and `permit_approve` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
