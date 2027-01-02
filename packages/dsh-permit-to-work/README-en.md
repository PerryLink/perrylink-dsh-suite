# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline permit-to-work checklist validator, approval recorder, and validity-window checker for DSH (version `0.1.3`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any EHS/MES vendor.

## What It Does

`dsh-permit-to-work` registers two tools:

- `permit_check` (read-only): Evaluates `permit` or `permitPath` (with optional `now`) for required fields (`id`, `type`, `applicant`, `area`, `start`, `end`, `status`; arrays `hazards`/`controls`/`approvals`), built-in high-risk control expectations (`hot-work`, `confined-space`, `working-at-height`, `electrical`, `excavation`, `lifting` with English/Chinese aliases), required approvals (`area-authority` and `safety` with aliases), and validity window (`pending`/`expired`/`blocked`), returning `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals`, and `summary`.
- `permit_approve`: Reads `permitPath`, records one `approval`, and writes to `outPath` (or updates `permitPath` in place when omitted); rejects duplicate roles, future-dated approvals, expired/terminal permits, invalid dates, and permits blocked by missing controls; moves `draft`/`pending` to `approved` once all required approvals are present and no high/critical findings remain.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Run `permit_check` on a permit JSON file to audit required controls, approvals, and validity dates.
2. Run `permit_approve` to record area-authority and safety approvals into the permit JSON.

## Boundaries & Disclaimer

- Checklist and record-keeping helper only; not a permit-issuing system and not legal, regulatory, or safety approval.
- Built-in control sets and roles are examples matched via lexical substrings; does not verify signatures, training records, gas-meter readings, isolation certificates, or user identity, and has no live EHS/MES/access-control connection.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
