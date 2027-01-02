# dsh-mcp-broker Screenshot Storyboard

1. **Frame 1 — Issue Scoped Lease (`mcp_broker_issue`)**
   - Show issuing a 900s lease for an MCP server with deduplicated scopes saved to `.dsh-mcp/leases.json`.
2. **Frame 2 — List Effective States (`mcp_broker_list`)**
   - Show filtering by `server` and displaying `active`, `expired`, and `revoked` counts.
3. **Frame 3 — Revoke Lease (`mcp_broker_revoke`)**
   - Show idempotently revoking a lease and confirming its updated status.
