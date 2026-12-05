# MCP tool policy — detail

`dsh-mcp-tool-policy` answers one question before an MCP tool call: **is this server/tool allowed, denied, or does it need a human decision?** It reads a local JSON rule file and returns the winning action with the rules that produced it.

## What is implemented

- Rule normalization from `{ rules }` or a bare array.
- Exact and wildcard (`*`) server matching; exact, wildcard, or omitted tool matching.
- Case-insensitive server/tool comparison.
- Deny > ask > allow precedence, then declaration order.
- Optional policy `default` (`allow` / `ask` / `deny`), with `ask` as the fallback.
- `validateRules` reports missing servers, invalid actions, duplicate ids, invalid defaults, non-array rules, and non-object rules as errors; auto-generated ids, empty tool filters, duplicate rules, and non-string reasons as warnings.
- `mcp_policy_check` and `mcp_policy_rules` Host tools.

## What is not implemented

- No interception, proxying, or blocking of MCP traffic; the decision is advisory.
- No authentication, signatures, or tamper evidence on the policy file.
- No per-argument or per-resource rules; rules match only server and tool names.
- No live reload watcher and no UI.

## Files

- `lib/logic.js` — pure normalization, matching, precedence, and validation.
- `index.js` — `mcp_policy_check` and `mcp_policy_rules` Host tools.
- `test/logic.test.js` — precedence, wildcard, default, and validation tests.
- `.dsh-mcp/policy.json` — default policy file read by both tools.
