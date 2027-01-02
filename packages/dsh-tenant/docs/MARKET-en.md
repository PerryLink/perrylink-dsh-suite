# dsh-tenant Market Listing (English)

## One-Line Positioning
A logical multi-tenant policy and audit plugin for DSH providing tenant-agent binding, workspace path containment checks, and JSONL audit usage aggregation.

## Target Users & Use Cases
- Teams running multi-client or multi-workspace agent sessions that need logical isolation checks and audit trails.
- Orchestrators validating `workspaceRoot` containment before accessing resources, with optional `dryRun` evaluation.
- Operators monitoring bound-agent counts and audit-derived usage summaries per tenant.

## Key Highlights
1. **Three-Tool Governance Loop**: `tenant_bind` enforces unique binding and `maxAgents`, `tenant_check` returns `allow`/`deny` with reason codes, and `tenant_list` aggregates plans, limits, and `.dsh-tenant/audit.jsonl` usage.
2. **Explicit Limit Semantics**: `maxAgents` is enforced at bind time, `maxTokensPerDay` is reported in summaries, and `0` indicates no limit.
3. **Honest Security Boundaries**: Clearly scoped as a logical policy layer rather than OS-level sandboxing or identity authentication.

## Listing Metadata Check
- Package: `dsh-tenant` (`0.1.2`, Apache-2.0)
- Permissions: `tools:register`, `fs:read`, `fs:write`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
