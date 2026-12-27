# dsh-clinical-pathway

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A deterministic completeness and variance checker for clinical pathways. It compares the planned steps with the recorded events, then reports missing required steps, optional gaps, unknown steps, chronological order problems, late steps, and day deviations that need a documented reason.

## Tools

- `pathway_check` — check `pathway` / `pathwayPath` against `actual` / `actualPath`; returns completed, missing, optional-missing, unexpected, order issues, late steps, and completion rate.
- `pathway_variance` — compare expected days with actual days; returns per-step deviation and status, delayed/early/on-time counts, unexplained variances with a placeholder, and totals. Optional `toleranceDays` (default `0`).

## Pathway format

```json
{
  "name": "Knee replacement",
  "steps": [
    { "id": "admission", "expectedDays": 0, "required": true },
    { "id": "surgery", "expectedDays": 1, "required": true },
    { "id": "rehab", "expectedDays": 3, "required": true },
    { "id": "discharge", "expectedDays": 5, "required": true },
    { "id": "followup", "expectedDays": 30, "required": false }
  ]
}
```

`expectedDays` is the expected **day of the pathway** (day 0 is the start), not a duration. `required` defaults to `true`. Duplicate or empty step ids are dropped.

## Actual format

```json
{
  "events": [
    { "stepId": "admission", "day": 0 },
    { "stepId": "surgery", "day": 1 },
    { "stepId": "rehab", "day": 3 },
    { "stepId": "discharge", "day": 6, "reason": "physiotherapy review" }
  ]
}
```

An event may carry a free-text `reason`. When the same step appears more than once, the first event with a numeric day wins.

## Result semantics

- `ok` is `false` when a required step is missing, the day order contradicts the pathway order, or an unknown step id appears. Lateness alone does not clear `ok`; use `variance` for that.
- `orderIssues` compares events sorted by day with the planned step order and reports the first contradiction against the highest step reached so far.
- In `variance`, a deviation within `toleranceDays` is `on-time`; otherwise it is `delayed` or `early` and requires a reason. A missing reason sets `reasonPlaceholder` to `<variance reason not recorded>` and increments `unexplained`.
- `totalDeviationDays` is the signed sum; `totalDelayDays` sums only positive deviations.

## State files

This plugin writes no state. It only reads the pathway and actual-events JSON files that you pass by path.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-clinical-pathway
```

## Limitation

This is an administrative variance check, not clinical judgment. It does not read the medical record, validate that an event actually happened, model branching pathways, or replace the treating team's review. Day numbers are whatever you supply; no timezone or shift calendar is applied. The reason placeholder only marks that documentation is missing — it does not suggest a cause. Findings are not medical advice and do not establish quality of care.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
