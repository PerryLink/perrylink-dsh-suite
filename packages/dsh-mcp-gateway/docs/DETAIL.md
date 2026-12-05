# MCP gateway — detail

`@perrylink/dsh-mcp-gateway` keeps a local inventory of MCP servers and a tool-call policy, so an agent can ask before reaching a server. It is a decision and audit tool, not a network component.

## Implemented

- Registry normalization: name, `stdio`/`http` transport, command, URL, declared tools, allow/deny patterns, risk.
- Glob matching (`*`) for declared tools and allow/deny rules.
- Deterministic precedence: deny > allow > declared-tools check > risk fallback.
- Registry add/replace with validation and immutable updates.
- JSONL audit of every `mcp_check` decision with timestamp, action, server, tool, risk, matched rule, and reason.
- `mcp_registry` (list/add) and `mcp_check` tools.

## Not implemented

- No MCP client, proxy, process supervisor, or traffic interception.
- No OAuth, credential storage, or secret redaction.
- No signed/hash-chained audit file.
- No remote registry import, trust scoring, or schema validation beyond normalization.
- No UI.

## Files

- `lib/logic.js` — pure registry and policy functions; covered by tests.
- `index.js` — Host plugin registration using `defineTool`; reads/writes the registry and audit.
- `test/logic.test.js` — `node:test` cases for normalization, matching, decisions, add/update, and audit records.
- `.dsh-mcp/registry.json`, `.dsh-mcp/audit.jsonl` — default state paths.
