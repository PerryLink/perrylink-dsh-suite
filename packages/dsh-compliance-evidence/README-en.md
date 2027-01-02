# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Compliance evidence pack plugin for DeepSeek Harness.** Scans local `*.jsonl` audit logs, maps records to SOC 2, ISO 27001, and MLPS controls, and generates SHA-256 hashed evidence packs and gap reports. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Trigger evidence collection in conversation, for example:

> Use `evidence_collect` on `./audit-logs` to build a SHA-256 hashed evidence pack, then run `evidence_gaps` to list covered, partial, and missing controls.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `evidence_collect` | Scan `*.jsonl` logs into a hashed evidence pack | Inputs `evidenceDir`, optional `controlsPath` and `outputPath`; maps `type`/`action`/`evidenceType`/`types` to 8 starter controls across SOC 2, ISO 27001, and MLPS; returns `items` (per-record SHA-256), pack `sha256`, counts, `gaps`, and `markdown` |
| `evidence_gaps` | Report control coverage gaps from an evidence pack | Inputs `evidencePath` and optional `controlsPath`; returns covered, partial, and missing controls |

## Rules, State & Boundaries

- **Controls & writes**: Suggested custom controls path is `.dsh-compliance-evidence/controls.json`. No local state is written unless `outputPath` is passed.
- **Starter controls**: Ships with 8 starter controls using all-required `evidenceTypes` matching; replace with your organization's control matrix for real audits.
- **Scope notice**: Local evidence organizer only — **not** a certification or audit opinion. Does not perform digital signing, timestamp authority (TSA) notarization, or retention enforcement.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
