# dsh-mcp-gateway Market Overview (EN)

## Positioning

An advisory local MCP server registry (`.dsh-mcp/registry.json`) and preflight allow/deny/ask checker with JSONL audit logging (`.dsh-mcp/audit.jsonl`) for DSH.

## Key Workflows

- **Server & Rule Registry**: Use `mcp_registry` (`list` / `add`) to register `stdio`/`http` servers, declared `tools`, `*` glob `allow`/`deny` patterns, and operator-assigned `risk` levels.
- **Preflight Check & Audit**: Run `mcp_check` to evaluate `{ server, tool }` under deterministic precedence (`deny` > `allow` > empty `tools` → `ask` > undeclared tool → `deny` > `low` → `allow`, higher risks → `ask`) and append to `.dsh-mcp/audit.jsonl`.

## Explicit Boundaries

- Advisory preflight check only, not an MCP proxy; does not intercept, start, or proxy traffic.
- Unsigned local JSONL audit; no OAuth, secret storage, or remote sync; relies on operator-supplied risk labels.
