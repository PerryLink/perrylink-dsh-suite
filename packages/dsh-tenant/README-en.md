# dsh-tenant

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

A logical multi-tenant policy and audit plugin for DSH (DeepSeek Shell) that manages tenant-to-agent bindings, checks workspace path containment, and summarizes audit usage records.

> **Independence Notice**: An independent community project maintained by PerryLink, not affiliated with DeepSeek or the official DSH team.

## Core Capabilities

- **Bind Agents (`tenant_bind`)**: Binds `{ tenantId, agentId }` in `.dsh-tenant/registry.json` and appends an audit entry; idempotent for the same pair and denies agents already bound elsewhere, missing tenants, or tenants at `maxAgents` capacity.
- **Check Access (`tenant_check`)**: Evaluates `{ tenantId, agentId, resource }` and returns `allow` or `deny` with code and reason after verifying tenant existence, agent binding, and `workspaceRoot` containment; appends to audit unless `dryRun: true`.
- **List Tenants & Usage (`tenant_list`)**: Lists tenants with plan, workspace root, limits (`maxAgents`, `maxTokensPerDay`, where `0` means unlimited), bound-agent count, and usage aggregated from `.dsh-tenant/audit.jsonl` (`maxAgents` is enforced on bind; `maxTokensPerDay` is reported only).

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-tenant
# Or from a local monorepo clone
dsh plugin --profile <name> add ./packages/dsh-tenant
```

Permissions: `tools:register`, `fs:read`, `fs:write`. Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Usage Example

```json
{
  "tool": "tenant_check",
  "arguments": {
    "tenantId": "acme",
    "agentId": "agent-1",
    "resource": "/srv/tenants/acme/reports/q1.json",
    "dryRun": false
  }
}
```

Bind agents with `tenant_bind`, run `tenant_check` before resource access, and inspect quota and audit summaries via `tenant_list`.

## Local Storage & Boundaries

- **Storage**: Reads and writes `.dsh-tenant/registry.json` and `.dsh-tenant/audit.jsonl` by default, overridable via `registryPath` and `auditPath`.
- **Boundaries**: Logical policy layer only—does not create OS users or enforce OS/filesystem permissions; `agentId` is self-asserted and unauthenticated; path containment normalizes strings without resolving symlinks or Windows short names and is case-sensitive; no cross-process file locking.

## Documentation & License

- Technical details: `docs/DETAIL.md`
- Market assets: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- License: Apache-2.0
