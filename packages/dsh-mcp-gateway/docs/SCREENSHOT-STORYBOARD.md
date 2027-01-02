# dsh-mcp-gateway Screenshot Storyboard

1. **Frame 1 — Register MCP Server (`mcp_registry`)**
   - Show adding a server with `transport`, `tools`, `allow`/`deny` glob patterns, and `risk` level into `.dsh-mcp/registry.json`.
2. **Frame 2 — Preflight Check & Audit (`mcp_check`)**
   - Show `mcp_check` returning `allow`, `ask`, and `deny` decisions with `matched` rule, `reason`, `risk`, and appended `.dsh-mcp/audit.jsonl` entries.
