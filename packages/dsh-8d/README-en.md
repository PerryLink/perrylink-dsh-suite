# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**8D / CAPA report completeness checker for DeepSeek Harness.** Checks disciplines D1–D8 and their key elements, returning per-step status, `findings`, a 0–100 `summary` score, and a `ready` flag. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-8d
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-8d
```

Trigger a check in conversation:

> Use `eightd_check` to verify whether `./reports/8d-2026-04.md` covers all D1–D8 disciplines and list missing elements.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-8d
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `eightd_check` | Check 8D / CAPA report completeness | Accepts `input` / `inputPath` / `text` / `textPath`; returns per-step D1–D8 status, `findings`, 0–100 `summary` score, and `ready` |
| `eightd_template` | Generate a standard 8D / CAPA skeleton | Returns a structured template covering required D1–D8 sections |

## Rules & Scope

- **Discipline-by-discipline D1–D8 coverage**: checks D1 (team), D2 (problem description), D3 (containment), D4 (root cause), D5 (permanent corrective actions), D6 (implementation & verification), D7 (prevention), and D8 (closure & recognition).
- **Deterministic lexical matching**: relies on offline keyword and structure checks for repeatable pre-submission self-review.
- **Scope notice**: completeness pre-check only — **not** a quality audit verdict, IATF 16949 certification sign-off, or regulated medical-device CAPA form.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, stateless, zero network requests, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
