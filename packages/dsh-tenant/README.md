# dsh-tenant

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A small tenant registry for multi-tenant agent workspaces. It binds agents to tenants, checks that a tenant's agents stay inside that tenant's workspace root, and reports per-tenant usage from an append-only audit log. It is a policy decision tool; it does not create operating-system users or enforce filesystem permissions.

## Tools

- `tenant_bind` — bind `{ tenantId, agentId }` from `.dsh-tenant/registry.json`; appends an audit record. Re-binding the same pair is idempotent; an agent already bound elsewhere, a missing tenant, or a full tenant is denied.
- `tenant_check` — evaluate `{ tenantId, agentId, resource }` and return `allow` or `deny` with a code and reason. Checks tenant existence, agent binding, and `workspaceRoot` containment. Appends an audit record unless `dryRun` is true.
- `tenant_list` — list tenants with plan, workspace root, limits, and bound-agent count, plus usage aggregated from `.dsh-tenant/audit.jsonl`.

## Registry

```json
{
  "version": 1,
  "tenants": {
    "acme": {
      "name": "Acme",
      "plan": "pro",
      "workspaceRoot": "D:/work/acme",
      "limits": { "maxAgents": 3, "maxTokensPerDay": 200000 },
      "agents": ["agent-1"]
    }
  }
}
```

`maxAgents` and `maxTokensPerDay` use `0` for "no limit". Limits are enforced for agent count on bind; the daily token number is reported by `tenant_list`, not enforced by `tenant_check`.

## State files

- `.dsh-tenant/registry.json` — tenant registry.
- `.dsh-tenant/audit.jsonl` — one JSON object per bind/check decision.

Both paths are overridable per call with `registryPath` and `auditPath`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-tenant
```

## Limitation

This release is a logical policy layer. The `agentId` is self-asserted and is not authenticated, path containment normalizes strings but does not resolve symlinks or Windows short names, and comparison is case-sensitive (so a differently-cased Windows path may be denied conservatively). There is no cross-process lock around the registry. It does not enforce OS-level isolation; pair it with real filesystem permissions for hard boundaries.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
