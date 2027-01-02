# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Stateless local transaction anomaly heuristics scanner for DSH with 6 built-in detectors and rule validation.

> **Non-Affiliation Notice**: `dsh-fraud` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Heuristic Transaction Scan (`fraud_scan`)**: Accepts inline `txns` or `txnsPath` plus optional `rules`/`rulesPath`, returning `findings`, a 0–100 triage `score`, `summary`, and the effective rules source; rows with non-numeric `amount` are skipped and counted in `summary.skipped`.
- **6 Built-In Detectors**: duplicate invoice (same `invoiceId` or same vendor+amount+date), round amount (integer `>= roundMinAmount`), weekend/holiday (Sat/Sun or `holidays` `YYYY-MM-DD`), split transaction (`>= splitMinCount` payments within `splitWindowDays` each `< splitThreshold` totalling `>= splitThreshold`), vendor=employee (normalized alphanumeric match), and over threshold (`abs(amount) > overThreshold`, `0` disables).
- **Rule Inspection & Validation (`fraud_rules`)**: `action: "list"` (default) shows effective rules; `action: "validate"` checks a rules object and reports `errors` and `warnings`.
- **Triage Score Weighting**: Weighted sum across findings (`critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`), capped at `100` as a review triage aid rather than a probability.

## Installation

```bash
dsh plugin --profile <name> add dsh-fraud
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## Tools & Rules Source

- **`fraud_scan`**: Scans transactions without writing any state; reads `.dsh-fraud/rules.json` if present, otherwise falls back to built-in defaults.
- **`fraud_rules`**: Lists effective rules or validates custom rule objects.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.3`
- **Permissions**: `tools:register`

## Boundaries & License

Heuristics only—findings are not proof of fraud and must never be used as the sole basis for payment blocking, disciplinary measures, or legal action. Licensed under Apache-2.0.
