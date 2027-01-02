# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deterministic medical and insurance claim pre-review checklist for DeepSeek Harness.** Checks required documents, claim types, amount bounds, date logic, and diagnosis matching, plus batch summary statistics. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-claim-review
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Pre-review a claim in conversation:

> Run `claim_check` on `./claims/claim-001.json` for required documents, amount bounds, and diagnosis codes, then call `claim_summary` for batch pass rates.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `claim_check` | Pre-review a single claim | Accepts `claim` / `claimPath` and optional `rules` / `rulesPath`; returns `ok: false` on `critical` / `high` / `medium` findings |
| `claim_summary` | Summarize a batch of claims | Accepts `claims` / `claimsPath`; returns pass rate, severity breakdown, and aggregate issues |

## Rules & Boundaries

- **Configurable rules**: supports `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount`, and `maxSubmissionLagDays`.
- **Severity gating**: marks `ok: false` whenever any `critical`, `high`, or `medium` finding is raised.
- **Scope notice**: deterministic **pre-review checklist** only — **not** claim adjudication or medical utilization review; pair with `dsh-fraud` for duplicate or altered claim screening.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, stateless read-only, zero network calls, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
