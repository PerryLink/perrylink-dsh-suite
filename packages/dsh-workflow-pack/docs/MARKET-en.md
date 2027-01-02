# dsh-workflow-pack Market Listing (English)

## One-Line Positioning
A read-only workflow template planning and validation plugin for DSH that lists packaged or custom JSON templates, validates dependency graphs, and builds parallel-layered execution plans.

## Target Users & Use Cases
- Agent builders who want deterministic topological layering before executing multi-step workflows.
- Teams reusing standardized JSON workflow templates and catching duplicate step IDs, unknown dependencies, or cycles early.
- Operators seeking a zero-write static planner without coupling to an execution runtime.

## Key Highlights
1. **Three Focused Tools**: `workflow_pack_list` discovers templates, `workflow_validate` detects structural defects, and `workflow_plan` outputs parallel layers, total order, cycles, and blocked steps.
2. **Bundled Read-Only Templates**: Ships ready-to-inspect JSON templates in `templates/` while also supporting custom directories, file paths, and inline JSON.
3. **Strict Planning Boundary**: Never executes steps, schedules jobs, retries failures, or auto-repairs cycles.

## Listing Metadata Check
- Package: `dsh-workflow-pack` (`0.1.2`, Apache-2.0)
- Permissions: `tools:register`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
