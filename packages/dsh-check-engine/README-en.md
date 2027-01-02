# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Declarative rule-pack engine for DeepSeek Harness.** Evaluates text documents or JSON objects using built-in (`tender`, `ehs`) or custom `*.json` rule packs, returning structured findings and optional SARIF 2.1.0 output. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-check-engine
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Run a rule pack in conversation:

> Call `check_packs` to list available packs, then run `check_run` with the `tender` pack and `format: "sarif"` against a proposal draft.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `check_run` | Run a rule pack against text or JSON | Accepts `packId` / `packPath`, `text` / `data`, optional `format: "sarif"`; returns findings or SARIF 2.1.0 |
| `check_packs` | List built-in and local rule packs | Lists built-in `tender`, `ehs`, and custom `*.json` rule packs |

## Rule Modes & Boundaries

- **Text rule modes**: supports `required`, `forbidden`, and `extract`.
- **JSON field rules**: supports `required`, `min`, `max`, `equals`, and `pattern`.
- **Scope notice**: findings are **prompts for human review only** — not a substitute for procurement legal counsel, EHS sign-off, or formal compliance certification.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, stateless read-only, zero network calls, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
