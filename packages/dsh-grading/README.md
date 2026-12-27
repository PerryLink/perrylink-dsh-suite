# dsh-grading

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Weighted rubric grading without a database. It validates a rubric, turns a submission into a pending scoring sheet when no scores exist, and aggregates human-provided scores into weighted points, a percentage, a level, and a short feedback summary.

## Tools

- `grade_submission` — grade one submission against a rubric. Pass `scores` as an id→score map or an array of `{ id, score, comment }`; omit `scores` to get a pending scoring sheet.
- `grade_rubric` — validate a rubric (`action: validate`) or list its criteria (`action: list`), including ids, weights, and max scores.

## Rubric and scores

```json
{
  "criteria": [
    { "id": "C1", "name": "Thesis", "weight": 2, "maxScore": 10, "description": "Clear thesis." },
    { "id": "C2", "name": "Evidence", "weight": 1, "maxScore": 5, "description": "Uses evidence." }
  ]
}
```

Scores may be `{ "C1": 8, "C2": 3 }` or:

```json
[
  { "id": "C1", "score": 8, "comment": "Strong thesis." },
  { "id": "C2", "score": 3 }
]
```

Weighted percentage = Σ(score × weight) / Σ(maxScore × weight) × 100. Scores are clamped to `[0, maxScore]`. When some criteria are unscored, the percentage covers only the scored criteria, `complete` is `false`, and `pending` lists the rest.

## State files

None. Inputs are inline objects or the JSON files given by `rubricPath`, `submissionPath`, and `scoresPath`; nothing is written.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-grading
```

## Test

```sh
node --test test/*.test.js
```

## Limitation

This is a rubric calculator, not an examiner. Every score is supplied by a human; the plugin does not read or judge the submission text, detect plagiarism, or guarantee fairness. Rubric quality and score validity remain the reviewer's responsibility. Deterministic output depends on explicit rubric weights and scores.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
