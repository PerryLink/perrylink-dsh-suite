# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A read-only workflow template planning and validation plugin for DSH (DeepSeek Shell) that lists packaged or custom JSON templates, builds layered topological plans, and detects dependency cycles or invalid steps.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **List Templates (`workflow_pack_list`)**: Lists templates from the packaged read-only `templates/` directory or a custom `templatesDir` with step counts and validity status.
- **Build Layered Plans (`workflow_plan`)**: Loads a plain JSON template `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` by `templateId`, `templatePath`, or inline `template`, groups independent steps into parallel layers, and returns ordered layers, total order, cycles, and blocked steps.
- **Validate Structure (`workflow_validate`)**: Reports duplicate step IDs, unknown dependencies, and dependency cycles; invalid templates are reported and never executed.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

Permissions: `tools:register`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

Use `workflow_pack_list` to discover packaged templates in `templates/`, check custom specs with `workflow_validate`, and generate layered schedules with `workflow_plan`.

## Templates & Boundaries

- **Read-Only Assets**: Packaged JSON templates live read-only under `templates/`; the plugin writes nothing to disk.
- **Boundaries**: Static planning and validation aid rather than an execution engine; it does not run steps, schedule jobs, retry failures, enforce compliance, repair cycles, or estimate duration, cost, or resource contention.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0
