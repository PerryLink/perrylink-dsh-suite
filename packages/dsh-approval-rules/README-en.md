# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Declarative approval rules engine for DeepSeek Harness.** Evaluates tool calls against `.dsh-approval/rules.json` using **deny > ask > allow** precedence (defaulting to `ask`). Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-approval-rules
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Evaluate a tool call policy in conversation:

> Use `approval_evaluate` to check tool `wire_transfer` with risk `high` and amount `25000`, and show which rules matched.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `approval_evaluate` | Evaluate an approval decision for a call | Accepts `{ tool, risk, amount }`; returns decision (`deny > ask > allow`) and matched rules |
| `approval_rules` | Inspect active approval rules | Reads and returns all rules from `.dsh-approval/rules.json` |

## Rule Semantics & Boundaries

- **Precedence & default**: strictly applies `deny > ask > allow` when multiple rules match; returns `ask` when no rule matches or `.dsh-approval/rules.json` is absent.
- **Filters (logical AND)**: supports `tool` (anchored glob `*` / `?`), `risk` (minimum risk level), and `amountOver` (exclusive lower bound).
- **Scope notice**: **advisory** decision engine only — reads `.dsh-approval/rules.json` without enforcing or intercepting host tool execution.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, read-only rules file, zero network requests, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
