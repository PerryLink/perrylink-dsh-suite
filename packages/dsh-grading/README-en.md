# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Stateless rubric calculator and validator for DSH: computes weighted percentage grades from human-supplied criterion scores and generates pending scoring sheets.

> **Non-Affiliation Notice**: `dsh-grading` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Submission Grading (`grade_submission`)**: Grades one submission against a rubric; accepts `scores` as an `id → score` map or an array of `{ id, score, comment }`, or omits `scores` to emit a pending scoring sheet.
- **Rubric Validation & Listing (`grade_rubric`)**: Supports `action: "validate"` to check rubric structure and `action: "list"` to display criterion IDs, weights, and max scores.
- **Weighted Percentage & Clamping**: Calculates `Σ(score × weight) / Σ(maxScore × weight) × 100`, clamps each score to `[0, maxScore]`, and on partial scoring sets `complete: false`, lists `pending` criteria, and computes the percentage over scored criteria only.
- **Stateless Input Modes**: Accepts inline objects or `rubricPath`/`submissionPath`/`scoresPath` files without writing anything to disk.

## Installation

```bash
dsh plugin --profile <name> add dsh-grading
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## Tools & Inputs

- **`grade_submission`**: Evaluates human-provided criterion scores against a rubric or emits a blank scoring sheet when `scores` is omitted.
- **`grade_rubric`**: Validates rubric definitions or lists criterion IDs, weights, and maximum scores.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.3`
- **Permissions**: `tools:register`

## Boundaries & License

Rubric calculator only, not an examiner: every score is human-supplied; the plugin does not judge submission prose or detect plagiarism. Licensed under Apache-2.0.
