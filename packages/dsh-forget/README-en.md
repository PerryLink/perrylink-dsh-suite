# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Record retention and redaction policy plugin for DeepSeek Harness.** Evaluates rules by record `type` and age to choose `delete`, `redact`, or `keep`. Planning is read-only and applying defaults to `dryRun: true` and refuses to overwrite source files. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-forget
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-forget
```

Trigger planning and safe application in conversation, for example:

> Use `forget_plan` on `.dsh-forget/records.json` to preview delete/redact/keep decisions, then run `forget_apply` (`dryRun: false`) to write the output file.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-forget
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `forget_plan` | Read-only retention planning per record | Reads rules and records (JSON array, `{ "records": [...] }`, object, or JSONL); returns per-record `action`, counts, `ageDays`, and matched rule IDs |
| `forget_apply` | Preview or write transformed records to a new file | Defaults to `dryRun: true`; with `dryRun: false` writes `outputPath` (default `.dsh-forget/records.applied.json`) and refuses to overwrite the source file |

## Rules, State & Boundaries

- **Matching & redaction**: Evaluated in order (**first match wins**); `olderThanDays` uses `>=` against `now` (unparseable timestamps never match age rules, `ageDays: -1`). Redaction keeps metadata (`id`, `type`, timestamp, `tags`, `tenant`), replaces other fields with `[REDACTED]`, and records `redactedFields`.
- **State files**: `.dsh-forget/rules.json`, `.dsh-forget/records.json`, and `.dsh-forget/records.applied.json`; source records are never modified.
- **Scope notice**: Record transformer only — **not** a secure erasure tool. Cannot guarantee physical deletion from backups, snapshots, journals, or other tools' logs.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
