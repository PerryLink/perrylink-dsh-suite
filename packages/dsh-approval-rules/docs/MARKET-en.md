# dsh-approval-rules Market Detail (English)

## What It Solves
Evaluate high-risk tool calls against declarative JSON approval rules with strict `deny > ask > allow` precedence and a safe `ask` default.

## Core Tools
- `approval_evaluate`: evaluates `{ tool, risk, amount }` against `.dsh-approval/rules.json` and returns the decision plus matched rules.
- `approval_rules`: lists all active approval rules in the workspace.

## Security & Scope
Pure Host-only, read-only, zero network access, declaring only `tools:register`. Advisory decision engine only—does not enforce host execution blocks.
