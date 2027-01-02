# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Per-agent identity registry and authorization audit plugin for DeepSeek Harness.** Registers scopes, tool allowlists (including `*` and prefix/suffix wildcards such as `db_*`), and expiry per agent, appending every authorization check to a JSONL audit log. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-agent-passport
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Bind and verify an agent identity in conversation:

> Use `identity_bind` to bind `analyst-bot` with a read-only scope and `db_*` allowlist, then run `identity_check` for `db_query`.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `identity_bind` | Register or update an agent identity | Binds agent ID, scopes, tool allowlists (`*`, `db_*`), and expiry |
| `identity_check` | Check authorization for a tool call | Returns `allow` / `deny` / `expired` and appends an audit entry |
| `identity_list` | List registered agent identities | Returns registered agents and active/expired summaries |

## State Files & Boundaries

- **Local persistence**: stores identities in `.dsh-identity/registry.json` and appends check records to `.dsh-identity/audit.jsonl`.
- **Wildcard allowlists**: supports full `*` and prefix/suffix patterns (e.g., `db_*`), automatically returning `expired` after expiry.
- **Scope notice**: **advisory** check only — no encryption, cryptographic signing, or hash chaining, and it trusts the local system clock.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, zero network calls; explicitly declares `tools:register`, `fs:read`, and `fs:write` for `.dsh-identity/`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
