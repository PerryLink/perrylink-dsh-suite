# dsh-clinical-trial Marketplace Details (English)

## What It Solves
Pre-checks GCP / CTMS trial document checklists, informed consent timing, adverse-event (AE/SAE) reporting fields, overdue monitoring visits, and open deviations before human review.

## Core Tools
- `trial_check`: Flags missing `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, explicit `signed: false`/`approved: false`, invalid/future dates, consent before ICF version date, incomplete AE/SAE reporting, overdue monitoring, and open deviations.
- `trial_summary`: Summarizes present/missing counts, completeness percentage, missing documents, and severity totals.

## Security & Boundaries
Host-only, stateless read-only; referenced paths are checked for presence only and never opened. Zero outbound network access; declares `tools:register` only. Pre-check checklist only — not a GCP compliance conclusion.
