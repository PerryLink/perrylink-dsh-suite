# dsh-workflow-pack

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Reusable workflow templates with dependency validation, cycle detection, and topological planning. Templates are plain JSON, so a new process is data, not code.

## Tools

- `workflow_pack_list` — list packaged templates or a custom `templatesDir` with step count and validity.
- `workflow_plan` — load a template by `templateId`, `templatePath`, or inline object and return ordered layers, total order, cycles, and blocked steps.
- `workflow_validate` — report duplicate step ids, unknown dependencies, and dependency cycles.

## Template format

```json
{
  "id": "release",
  "name": "Release readiness",
  "steps": [
    { "id": "scope", "title": "Freeze scope", "dependsOn": [], "inputs": ["brief"] },
    { "id": "build", "title": "Build", "dependsOn": ["scope"], "inputs": ["repository"] }
  ]
}
```

`dependsOn` entries must name existing step ids. A plan groups independent steps into the same layer. Invalid templates are reported, never executed: cycles, duplicate ids, and unknown dependencies are validation errors.

## State files

No state file is written. Packaged templates live read-only in `templates/`; `templatesDir`, `templatePath`, and inline `template` are explicit tool parameters.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-workflow-pack
```

## Limitation

This is a planning and validation aid, not an execution engine. It does not run steps, schedule jobs, retry failures, or enforce that a workflow was followed. A cycle is reported as an error rather than repaired, and `workflow_plan` plans only the dependency graph — it does not estimate duration, cost, or resource contention.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
