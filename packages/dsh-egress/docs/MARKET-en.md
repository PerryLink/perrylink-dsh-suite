# dsh-egress Marketplace Details (English)

## What It Solves
Evaluates outbound URLs and HTTP methods against workspace domain/path policies (`allow | deny | ask`) and records decisions in a local JSONL audit log.

## Core Tools
- `egress_check`: Evaluates `{ url, method }` against `.dsh-egress/policy.json` (`deny > ask > allow > default`) and appends to `.dsh-egress/audit.jsonl` unless `dryRun` is set.
- `egress_audit`: Summarizes `.dsh-egress/audit.jsonl` by action, top hosts, HTTP methods, and recent decisions.

## Security & Boundaries
Host-only with zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`. Policy decision tool only — does not intercept shell subprocess traffic, DNS, or provider requests.
