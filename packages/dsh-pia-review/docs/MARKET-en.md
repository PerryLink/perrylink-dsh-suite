# @perrylink/dsh-pia-review Market Overview (EN)

## Positioning

A PIPL/GDPR privacy impact screening plugin (`@perrylink/dsh-pia-review`) for DSH that surfaces risk findings, missing controls, recommendations, and an eight-item checklist before formal lawyer or DPO review.

## Key Workflows

- **Plan Screening**: `privacy_assess` checks data inventory, purpose, consent/lawful basis, retention, sensitive-data separate consent, cross-border mechanisms, third-party DPAs, and DPIA triggers.
- **Eight-Item Checklist**: `privacy_checklist` returns structured control items with requested evidence and legal anchors.

## Explicit Boundaries

- Screening aid only, not legal advice or compliance certification; writes no state and makes no network calls.
- Heuristic keyword-based checks over supplied fields only; real processing activities require a qualified privacy lawyer or DPO.
