# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local model cost routing and bookkeeping plugin for DeepSeek Harness.** Chooses which model a call should use based on a price/quality policy and remaining budget, and appends estimated spend to a JSONL log. Never calls a model, never reads credentials, and never modifies profiles. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-cost-router
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Trigger routing and bookkeeping in conversation, for example:

> Use `route_model` with `complexity: "high"` and remaining budget to pick a model, then call `cost_record` to log the estimated spend.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `route_model` | Select a model by quality level and remaining budget | Inputs `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4, or 1–5), `budgetLeft`, optional `policyPath`; returns `model`, `estimatedCost`, `reason`, and `alternatives` |
| `cost_record` | Price a call from policy and append one JSONL entry | Inputs `model`, `tokensIn`, `tokensOut`, optional `recordsPath`/`policyPath`; prices per 1,000 tokens (unknown models logged at `0` and flagged unpriced) |

## Policy, State & Boundaries

- **Routing order**: Picks the cheapest model meeting the quality floor within budget; otherwise the highest-quality affordable model; otherwise the cheapest model with an explicit overrun reason; falls back to `default` at cost `0` when the model list is empty.
- **State files**: `.dsh-cost/policy.json` (missing treated as empty policy) and `.dsh-cost/records.jsonl` (append-only log), both overridable per call. No currency assumptions or conversions.
- **Scope notice**: Prices and quality scores are user heuristics, not live quotes. Does not enforce provider budgets, intercept calls, or auto-subtract past spend from `budgetLeft`; JSONL has no tamper-evident signature.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, zero outbound network calls; declares `tools:register`, `fs:read`, and `fs:write`.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
