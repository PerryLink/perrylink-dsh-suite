# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**GCP / CTMS clinical trial document pre-check plugin for DeepSeek Harness.** Checks trial document completeness, informed consent, date logic, adverse-event logs, monitoring schedules, and open deviations before human review. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

Trigger a pre-check in conversation, for example:

> Use `trial_check` on `./data/trial.json` to inspect GCP documents and AE logs, then run `trial_summary` for completeness and severity counts.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `trial_check` | Validate GCP/CTMS checklist, dates, consent, and AE logs | Inputs inline `trial` or `trialPath`; flags missing `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, explicit `signed: false`/`approved: false`, invalid/future dates, consent before ICF version date, incomplete AE/SAE reporting, overdue monitoring, and open deviations |
| `trial_summary` | Summarize trial checklist completeness | Inputs inline `trial` or `trialPath`; returns present/missing counts, completeness percentage, missing docs, and severity counts |

## Rules & Boundaries

- **Checklist & date logic**: Inspects all six core document groups, signature/approval flags, version/approval/visit chronology, consent-vs-ICF dates, AE term/date completeness, and serious AE reporting order.
- **Presence-only paths**: Referenced document paths are checked for presence only — external files are never opened or parsed.
- **Scope notice**: Document checklist pre-check only — **not** a GCP compliance conclusion, regulatory audit opinion, or clinical advice.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
