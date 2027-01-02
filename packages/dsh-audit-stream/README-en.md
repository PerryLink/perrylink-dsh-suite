# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Hash-chained JSONL audit stream plugin for DeepSeek Harness.** Maintains an append-only SHA-256 hash-chained log with integrity verification, tailing, and JSONL or simple CEF export. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-audit-stream
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

Append and verify audit records in conversation:

> Use `audit_append` to log a deployment approval event, then call `audit_tail` to read the last 5 entries and verify chain integrity.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `audit_append` | Append a SHA-256 hash-chained record | Writes an event payload chained to `prevHash` (64 zeros for genesis) |
| `audit_tail` | Read recent entries and verify the chain | Returns the latest N entries plus hash-chain verification status |
| `audit_export` | Export the audit stream | Exports records in JSONL or simple CEF format |

## Storage & Boundaries

- **Default stream path**: `.dsh-audit/stream.jsonl` (overridable via `streamPath`).
- **Tamper-evident chain**: each line hashes its content and previous hash so edits to prior entries are detectable.
- **Scope notice**: **tamper-evident**, not tamper-proof — no cryptographic signing, remote anchoring, or file locking; suffix truncation cannot be detected locally alone.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, zero network calls; explicitly declares `tools:register`, `fs:read`, and `fs:write` for `.dsh-audit/`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
