# Permission migration — detail

`dsh-permission-migrate` turns Claude Code permission rules into a neutral DSH-style rule object and validates the result. It is a static translation and review aid, not a policy engine.

## What is implemented

- Parsing `Tool(pattern)`, bare `Tool`, malformed parentheses, and empty entries.
- Migration of `permissions.allow`, `permissions.deny`, and `permissions.ask`, including inline JSON settings text.
- Warning collection for missing/invalid permission groups and non-string entries.
- Validation of action, tool, pattern, raw provenance, duplicate rules, and same-pattern action conflicts.
- JSON and dependency-free YAML rendering.
- Two Host tools: `permission_migrate` and `permission_validate`.

## What is not implemented

- No enforcement, rule application, or profile modification.
- No Claude Code hooks, sandbox, environment, model, or MCP permission migration.
- No semantic overlap analysis beyond identical `tool(pattern)` keys.
- No verification that a tool name exists in the target DSH installation.
- No rewriting of Claude Code `:*` prefix patterns into DSH globs.
- No UI.

## Files

- `lib/logic.js` — pure parser, migration, validation, and YAML logic.
- `index.js` — DSH Host plugin registering `permission_migrate` and `permission_validate`.
