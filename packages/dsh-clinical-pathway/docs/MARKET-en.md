# dsh-clinical-pathway Marketplace Details (English)

## What It Solves
Quickly compares a standard clinical pathway against actual execution records before chart review to flag missing required steps, step-order contradictions, day delays, and unexplained variances.

## Core Tools
- `pathway_check`: Reports completed, missing, optional-missing, unexpected items, `orderIssues`, late steps, completion rate, and `ok` (`false` only on missing required steps, order conflicts, or unknown `stepId`).
- `pathway_variance`: Computes `on-time`/`delayed`/`early`, signed `totalDeviationDays`, and positive `totalDelayDays` from day 0, filling missing reasons with `reasonPlaceholder` and counting `unexplained`.

## Security & Boundaries
Host-only, stateless read-only, zero outbound network access; declares `tools:register` only. Administrative variance check only — not clinical judgment or medical advice.
