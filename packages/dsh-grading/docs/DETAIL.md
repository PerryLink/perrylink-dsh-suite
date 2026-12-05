# Rubric grading — detail

`dsh-grading` implements the arithmetic and bookkeeping around a human grading workflow. It never invents scores: without `scores` it returns a scoring sheet, and with `scores` it aggregates them.

## Implemented

- `validateRubric`: missing/duplicate ids, non-positive weights, non-positive max scores, and missing name/description warnings; normalized criteria and total/max totals.
- `normalizeRubric`: defensive defaults for ids, names, weights, and max scores.
- `gradeSubmission`:
  - id→score maps and `{ id, score, comment }` arrays;
  - clamping to `[0, maxScore]` with a `clamped` status;
  - invalid-score detection and unknown-id reporting;
  - weighted percentage over scored criteria, weighted points, level (excellent/good/satisfactory/pass/fail), completeness, and pending ids;
  - answer mapping from `submission.answers`;
  - a pending scoring sheet with `graded: false` when no usable scores exist.
- `feedbackSummary`: short text for graded, incomplete, clamped, invalid, and ungraded results.

## Not implemented

- No automatic reading or judging of submission text.
- No LLM scoring, plagiarism detection, moderation, or grade storage.
- No per-criterion minimums, penalties, curves, or rubric version migration.
- Percentages over partially scored rubrics are not comparable with fully scored ones.

## Files

- `index.js` — Host tools `grade_submission`, `grade_rubric`.
- `lib/logic.js` — pure normalization, validation, grading, and feedback.
- `lib/util.js` — shared JSON helpers (synced from `_shared/util.js`).
- `test/logic.test.js` — pure-logic tests.
- `locale/en.json`, `locale/zh.json`, `icon.svg`, `README.md`, `cordis.patch.yml`.
