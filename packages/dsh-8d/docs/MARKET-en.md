# dsh-8d Market Detail (English)

## What It Solves
Run a fast deterministic completeness pre-check across all eight 8D / CAPA disciplines (D1–D8) before submitting quality reports, catching missing root-cause verification or recurrence-prevention elements early.

## Core Tools
- `eightd_check`: inspects text or structured input and returns per-step status, `findings`, a 0–100 `summary` score, and a `ready` flag.
- `eightd_template`: generates a standard D1–D8 report skeleton.

## Security & Scope
Pure Host-only, stateless, zero network access, declaring only `tools:register`. Completeness pre-check only—not a quality audit verdict or regulated IATF 16949 / medical CAPA form.
