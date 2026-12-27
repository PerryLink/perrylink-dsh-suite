# dsh-approval-rules

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Declarative allow / ask / deny rules for tool calls. Rules live in JSON, so an approval policy changes without a code change. Precedence is **deny > ask > allow**, and the safe default is `ask`.

## Tools

- `approval_evaluate` — evaluate `{ tool, risk, amount }` against `.dsh-approval/rules.json` or inline rules; returns `action`, every matching rule, the winning rule id, and the reason.
- `approval_rules` — list and validate rules; reports missing or duplicate ids and invalid filters.

## Rule format

```json
{
  "version": 1,
  "rules": [
    { "id": "allow-read", "tool": "read_*", "action": "allow", "reason": "reads are safe" },
    { "id": "review-write", "tool": "write_*", "action": "ask", "reason": "writes need review" },
    { "id": "deny-shell", "tool": "shell_run", "risk": "high", "action": "deny", "reason": "high-risk shell" },
    { "id": "large-payment", "tool": "pay_*", "amountOver": 1000, "action": "ask", "reason": "large payment" }
  ]
}
```

- `tool` — optional anchored glob (`*` and `?`) against the tool name; omitted means any tool.
- `risk` — optional **minimum** risk; `high` matches `high` and `critical`.
- `amountOver` — optional exclusive lower bound; `100` matches `101` but not `100`.
- All present filters must match (logical AND).

An invalid rule is ignored at evaluation time and reported by `approval_rules`; it never silently becomes an allow.

## State files

Read-only by default: `.dsh-approval/rules.json`. No evaluation is persisted. Use the `path` parameter for another policy file, or `rules` for an inline object.

A missing rules file is treated as an empty rule set, so every request returns `ask`; create the file to start deciding.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-approval-rules
```

## Limitation

This is an advisory decision engine, not an enforcement layer. It does not intercept tool calls, block execution, show an approval UI, or record who approved what. Enforcement requires the agent, a wrapper, or a host hook to call `approval_evaluate` before the action and honor the result. Risk levels are caller-supplied labels, not computed classifications.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
