# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Contract obligation scanner and local deadline ledger plugin for DeepSeek Harness.** Extracts clauses carrying obligations or deadlines, infers the responsible party, normalizes dates into `dueAt`, and tracks items in a local JSON ledger. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Trigger extraction and tracking in conversation, for example:

> Use `obligation_extract` on `./contracts/vendor.txt`, then run `obligation_ledger` (`action: "add"` and `"due"`) to record obligations and list items due within 14 days.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `obligation_extract` | Read-only clause and deadline extractor | Inputs `text` or `textPath`; returns `party`, `obligation`, `deadline`, `clause`, and 1-based `line` per matched clause |
| `obligation_ledger` | Manage local JSON ledger and query due items | Inputs `action` (`add`/`list`/`due`), optional `ledgerPath`; `add` deduplicates by party+obligation+deadline; `due` returns open items due within `days` (default `14`, including overdue) sorted by `daysLeft` |

## Rules, State & Boundaries

- **Extraction & state**: Matches Chinese/English obligation phrasing plus relative and absolute dates; stores entries in `.dsh-contract/ledger.json` by default (created on first `add`, overridable via `ledgerPath`).
- **Heuristic limits**: Regex-based extraction may miss paraphrased duties or capture non-duty clauses; party attribution picks the first named party; relative deadlines anchor at add time and count business days as calendar days.
- **Scope notice**: `due` is a read-time filter only (no reminders or notifications). No PDF/DOCX/OCR, signature validation, or legal analysis — verify against the signed contract; **not** legal advice.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
