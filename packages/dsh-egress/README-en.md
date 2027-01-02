# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Domain and HTTP-method egress policy and JSONL audit plugin for DeepSeek Harness.** Evaluates a target URL and HTTP method against a workspace policy (`allow | deny | ask`) and appends a local JSONL audit entry. This is a policy decision tool, not a network proxy. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-egress
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-egress
```

Trigger policy checks and audit summaries in conversation, for example:

> Use `egress_check` to evaluate a URL and HTTP method against `.dsh-egress/policy.json`, then run `egress_audit` to summarize recent decisions and top hosts.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `egress_check` | Evaluate `{ url, method }` against workspace policy | Inputs `{ url, method }` and optional `dryRun`; checks `.dsh-egress/policy.json`, returns `allow`/`deny`/`ask` plus matched rule IDs, and appends one audit record unless `dryRun` is set |
| `egress_audit` | Summarize local egress audit log | Reads `.dsh-egress/audit.jsonl`; returns counts by action, top hosts, methods, and recent decisions |

## Policy, State & Boundaries

- **Precedence**: Any matching `deny` wins, then `ask`, then `allow`; otherwise `default`. Wildcards such as `*.example.org` match both `example.org` and any subdomain.
- **State files**: `.dsh-egress/policy.json` (policy rules) and `.dsh-egress/audit.jsonl` (append-only audit log).
- **Scope notice**: Does **not** intercept shell subprocess traffic, DNS, or model-provider requests; enforcement requires the agent or wrapper tool to call `egress_check` before fetching.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
