# dsh-mcp-tool-policy Screenshot Storyboard

1. **Frame 1 — Validate Policy Rules (`mcp_policy_rules`)**
   - Show running `mode: "validate"` and `mode: "list"` against `.dsh-mcp/policy.json`, displaying normalized rules and `allow`/`ask`/`deny` counts.
2. **Frame 2 — Evaluate Tool Call (`mcp_policy_check`)**
   - Show `{ server, tool }` matching multiple rules and resolving under `deny > ask > allow` precedence with matching rule IDs and reason.
