# dsh-egress

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Domain and HTTP-method egress policy with a JSONL audit. The plugin evaluates a URL against a workspace policy and records the decision; it is a policy decision tool, not a network proxy.

## Tools

- `egress_check` — evaluate `{ url, method }` against `.dsh-egress/policy.json`, return `allow | deny | ask` plus matched rule ids, and append one audit record (unless `dryRun`).
- `egress_audit` — summarize `.dsh-egress/audit.jsonl`: counts by action, top hosts, methods, recent decisions.

## Policy

```json
{
  "version": 1,
  "default": "deny",
  "rules": [
    { "id": "read-docs", "action": "allow", "domains": ["docs.example.com"], "methods": ["GET"] },
    { "id": "any-sub", "action": "allow", "domains": ["*.example.org"] },
    { "id": "upload", "action": "ask", "domains": ["upload.example.net"], "pathPrefix": "/v1" },
    { "id": "metadata", "action": "deny", "domains": ["169.254.169.254"] }
  ]
}
```

Precedence: any matching `deny` wins, then `ask`, then `allow`; otherwise `default`. `*.example.org` matches `example.org` and any subdomain.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-egress
```

## Limitation

This release does not intercept shell subprocess traffic, DNS, or model-provider requests. It gives an agent a policy decision and an audit trail; enforcement requires the agent or a wrapper tool to call `egress_check` before fetching. A future release can ship a local proxy and a `ctx.tools.guard()` hook.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
