# dsh-claim-review Market Detail (English)

## What It Solves
Run deterministic pre-review checks on medical and insurance claims for required documents, allowed types, amount bounds, submission lag, and diagnosis matching, plus batch summary statistics.

## Core Tools
- `claim_check`: pre-reviews a single claim and marks `ok: false` on `critical`, `high`, or `medium` findings.
- `claim_summary`: summarizes pass rates and severity distributions across claim batches.

## Security & Scope
Pure Host-only, stateless read-only, zero network calls, declaring only `tools:register`. Pre-review checklist only—not claim adjudication (pair with `dsh-fraud` for duplicate or altered claims).
