# Tenant registry — detail

`dsh-tenant` answers two questions for a multi-tenant workspace: **which tenant does this agent belong to**, and **may it touch this resource**? It keeps the answers in a small JSON registry and an append-only JSONL audit.

## Implemented

- Registry normalization from an object map or an array, with defaults for name, plan, workspace, limits, and agents.
- `bindTenant`: existence checks, one-tenant-per-agent enforcement, `maxAgents` enforcement, idempotent re-bind, and an immutable result (a new registry is returned).
- `checkTenant`: tenant existence, agent binding/cross-tenant detection, and workspace-root containment that rejects `..` escapes and prefix look-alikes (`/work/a` vs `/work/ab`).
- `listTenants` and `usageSummary`: per-tenant agent counts, binds, checks, allow/deny counts, tokens, and daily-token percentage.
- JSONL audit for bind and check decisions, including denials.
- Tools `tenant_bind`, `tenant_check`, and `tenant_list`.

## Not implemented

- No authentication of `agentId`; it is a self-asserted label.
- No OS users, filesystem ACLs, containers, symlink resolution, or Windows short-name expansion; path comparison is case-sensitive.
- No hard enforcement of `maxTokensPerDay`; `tenant_check` reports it through `tenant_list` only.
- No registry write lock for concurrent sessions.
- No UI.

## Files

- `lib/logic.js` — pure registry, path-containment, and usage logic; covered by tests.
- `index.js` — Host plugin registration with `defineTool`.
- `.dsh-tenant/registry.json` — default registry path.
- `.dsh-tenant/audit.jsonl` — default audit path.
