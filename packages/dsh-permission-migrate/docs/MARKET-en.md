# dsh-permission-migrate Market Overview (EN)

## Positioning

A read-only static translator and validator that converts Claude Code `allow`/`deny`/`ask` permission blocks into DSH-style rule objects and flags empty or conflicting entries.

## Key Workflows

- **Static Rule Translation**: `permission_migrate` reads inline `settings` or `settingsPath` and outputs JSON or YAML rules with per-action counts while preserving `:*` syntax.
- **Conflict & Schema Validation**: `permission_validate` flags unknown actions, empty fields, non-object entries, same-`tool(pattern)` action conflicts, missing `raw` provenance, and duplicates.

## Explicit Boundaries

- Syntax translator only, not an enforcement layer; writes no settings and modifies no DSH profile.
- Does not verify tool existence or migrate hooks, sandbox, environment, model, or MCP settings; conflict detection covers identical `tool(pattern)` pairs only.
