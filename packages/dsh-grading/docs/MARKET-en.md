# dsh-grading Market Overview (English)

## Positioning

A stateless rubric calculator and validator for DSH: compute weighted percentage scores from human-supplied criterion grades and emit blank scoring sheets when scores are not yet entered.

## Key Highlights

- **Exact Weighting & Clamping**: Applies `Σ(score × weight) / Σ(maxScore × weight) × 100` and clamps every criterion score to `[0, maxScore]`.
- **Partial Scoring & Pending Sheets**: Omitting `scores` generates a pending scoring sheet; partial submissions set `complete: false`, list `pending` items, and calculate percentages over scored criteria only.
- **Stateless & File-Friendly**: Accepts inline inputs or `rubricPath`/`submissionPath`/`scoresPath`, paired with `grade_rubric` (`validate` / `list`).

## Scope & Boundaries

- Ideal for coursework rubrics, peer review scorecards, and structured committee grading.
- Calculator only, not an examiner: every score must come from a human; no prose evaluation or plagiarism detection.
