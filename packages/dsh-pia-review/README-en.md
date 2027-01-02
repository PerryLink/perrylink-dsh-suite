# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

PIPL/GDPR privacy impact screening and eight-item control checklist plugin for DSH (package `@perrylink/dsh-pia-review`, version `0.1.1`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any regulator or law firm.

## What It Does

`@perrylink/dsh-pia-review` writes no state and makes no network calls (reading only an optional `inputPath`), registering two tools:

- `privacy_assess`: Evaluates `input` or `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`; unknown values normalized) and returns `risk`, `score`, `findings` (`high`/`medium`/`low`), `missingControls`, `recommendations`, and `summary`. Checks missing inventory/purpose/consent/retention, sensitive personal data without separate consent (biometrics, health, financial accounts, specific identity, location, religion, minors under 14), cross-border transfers without destinations or recognized mechanisms, third parties without DPAs, and DPIA triggers.
- `privacy_checklist`: Returns the eight-item control checklist with requested evidence and legal anchors.

## Installation & Requirements

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`

## Quick Start

1. Run `privacy_assess` on a personal-data processing plan JSON to surface risk findings and missing controls.
2. Run `privacy_checklist` to prepare evidence for a privacy lawyer or DPO review.

## Boundaries & Disclaimer

- Screening aid only, not legal advice; heuristic scores are not a PIPL/GDPR compliance certification.
- Inspects only supplied fields with keyword-based sensitive-data detection; cannot verify consent records, contracts, or security controls. Consult a qualified privacy lawyer or DPO for real processing activities.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
