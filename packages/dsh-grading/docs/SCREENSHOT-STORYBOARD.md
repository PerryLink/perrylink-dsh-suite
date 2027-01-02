# dsh-grading Screenshot Storyboard

1. **Shot 1 — Rubric Validation (`grade_rubric`)**: Show `grade_rubric` with `action: "validate"` and `action: "list"` displaying criterion IDs, weights, and `maxScore` values.
2. **Shot 2 — Pending Sheet & Partial Grading (`grade_submission`)**: Show calling `grade_submission` without `scores` to emit a pending sheet, followed by a partial score pass returning `complete: false` and `pending`.
3. **Shot 3 — Final Weighted Result**: Show a complete graded output with clamped scores, comments, and the final weighted percentage.
