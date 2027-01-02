# dsh-mcp-tool-policy Market Overview (EN)

## Positioning

A read-only advisory MCP tool policy evaluator for `.dsh-mcp/policy.json` in DSH, applying deterministic **deny > ask > allow** precedence and built-in rule validation.

## Key Workflows

- **Policy Evaluation**: `mcp_policy_check` evaluates `{ server, tool }` case-insensitively with exact or `*` selectors, returning the winning action, matching rule IDs, reason, and default fallback status (missing file defaults to `ask`; invalid actions fail closed).
- **Rule Inspection & Validation**: `mcp_policy_rules` supports `list` (normalized rules and action counts) and `validate` (`valid`, `errors`, `warnings`).

## Explicit Boundaries

- Read-only against `.dsh-mcp/policy.json` (writes no state); advisory policy decision tool only, not an MCP proxy or enforcement layer.
- No signatures, tamper evidence, UI, or live reload.
