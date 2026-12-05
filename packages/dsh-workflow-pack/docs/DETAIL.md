# Workflow pack — detail

`dsh-workflow-pack` turns a workflow description into a checked, layered plan. It is deliberately stateless: templates are files, plans are computed on demand.

## Implemented

- Template normalization with safe defaults for `name`, `title`, `dependsOn`, and `inputs`.
- Validation for missing template id, empty steps, empty step ids, duplicate step ids, unknown dependencies, and dependency cycles.
- Cycle detection with a closed path (`a -> b -> a`) for diagnostics.
- Topological layering; independent steps share a layer and template order is preserved within a layer.
- Blocked-step reporting for cycles and missing dependencies.
- Template listing from an array or an object map, including invalid entries.
- Three packaged templates: `release`, `incident`, `content-publish`.

## Not implemented

- No step execution, scheduling, retries, or state persistence.
- No duration/cost estimation, critical-path analysis, or resource constraints.
- No template signing or schema migration.
- No UI.

## Files

- `lib/logic.js` — pure validation and planning, covered by tests.
- `index.js` — DSH Host plugin using `defineTool`.
- `templates/*.json` — packaged workflow templates.
