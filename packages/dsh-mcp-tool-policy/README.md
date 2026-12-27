# dsh-mcp-tool-policy

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Per-server and per-tool MCP policy. Rules return `allow`, `ask`, or `deny`; the decision can be checked before an MCP tool call, and the policy file can be listed and validated.

## Tools

- `mcp_policy_check` — evaluate `{ server, tool }` against `.dsh-mcp/policy.json`. Returns the winning action, all matching rule ids, the winning reason, the policy default, and whether the default was used.
- `mcp_policy_rules` — with `mode: "list"` (default), return normalized rules and allow/ask/deny counts; with `mode: "validate"`, return `valid`, `errors`, and `warnings`.

## Policy rules

Default path: `.dsh-mcp/policy.json`.

```json
{
  "default": "ask",
  "rules": [
    { "id": "read-fs", "server": "filesystem", "tool": "read_file", "action": "allow", "reason": "workspace read" },
    { "id": "all-shell", "server": "shell", "action": "ask", "reason": "shell needs review" },
    { "id": "deny-secret", "server": "*", "tool": "read_secret", "action": "deny", "reason": "secrets are forbidden" }
  ]
}
```

- `server`: exact name, or `*` for any server.
- `tool`: exact name, or omitted/`*` for every tool on the server.
- `action`: `allow`, `ask`, or `deny`; precedence is **deny > ask > allow**, then declaration order.
- `reason`: optional explanation returned with the decision.
- `default`: action used when no rule matches; `ask` when absent or invalid.

Matching is case-insensitive for server and tool names. If the file is missing, the plugin uses an empty policy with the `ask` default. Malformed JSON is an error rather than being silently replaced.

## State files

Default policy path: `.dsh-mcp/policy.json` (shared with other `.dsh-mcp` ledger files, but this plugin only reads `policy.json`).

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-mcp-tool-policy
```

## Limitation

This is a **policy decision tool, not an MCP proxy or enforcement layer**. It does not intercept MCP requests, authenticate clients, or block a call by itself; enforcement requires the agent, host, or an MCP wrapper to call `mcp_policy_check` before using a tool. There is no signature or tamper evidence on the policy file, no UI, and no live reload. Invalid rules can be ignored by the checker (normalization fails closed for unknown actions), so run `mcp_policy_rules` in `validate` mode after editing.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
