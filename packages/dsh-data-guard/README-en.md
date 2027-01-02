# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local sensitive-data scanner and redaction plugin for DeepSeek Harness.** Scans text for phone numbers, emails, ID cards, bank cards, and API keys and replaces matches with `[REDACTED:TYPE]` before storing or sharing. All detection is local and regex-based; nothing leaves the machine. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-data-guard
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Trigger scanning and redaction in conversation, for example:

> Use `data_scan` on `./notes/export.txt` to inspect sensitive matches, then `data_redact` to output redacted text and replacement counts.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `data_scan` | Detect sensitive identifiers in text | Inputs inline `text` or `textPath`; returns `{ type, severity, start, end, match }` findings, counts by type/severity, and highest severity |
| `data_redact` | Replace matches with `[REDACTED:TYPE]` | Inputs inline `text` or `textPath`; returns redacted text and replacement count |

## Rules, Config & Boundaries

- **Built-in pack & precedence**: Built-in `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium); overlapping matches resolve in rule order (`id_card` wins over `bank_card`).
- **Custom rules**: Optional read-only `.dsh-dataguard/rules.json` replaces the built-in pack when present; `g` flag is always added while preserving `i`/`m`/`s`/`u`; invalid rules are skipped; writes no files.
- **Scope notice**: Heuristic regex guard only — not a data-classification system. May miss spaced, hyphenated, international, or obfuscated values or flag look-alike numbers; no checksum/Luhn checks, no image/PDF/spreadsheet scanning, and no automatic interception. Review findings before treating output as compliant.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
