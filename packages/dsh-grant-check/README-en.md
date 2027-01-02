# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Stateless pre-submission grant proposal checklist runner for DSH: checks plain text and structured budget data against configurable section, regex, and sum rules.

> **Non-Affiliation Notice**: `dsh-grant-check` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project, NSFC, or any funding agency.

## Key Capabilities

- **Proposal Pre-Check (`grant_check`)**: Accepts `text`/`textPath`, optional budget `data`/`dataPath`, and optional `checklistPath`; returns per-rule `findings` and `summary` (passed/failed/skipped counts and score).
- **Bundled Example Checklist (`checklists/nsfc.json`)**: Ships with 8 unofficial NSFC-style example rules: `NSFC-01` section 立项依据 (≥80 chars), `NSFC-02` section 研究内容 (≥60 chars), `NSFC-03` section 研究基础 (≥40 chars), `NSFC-04` budget sum, `NSFC-05` ethics regex, `NSFC-06` timeline regex, `NSFC-07` references section, and `NSFC-08` signature/seal regex.
- **3 Rule Types**: Supports `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`), and `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance`; missing data is skipped as `no-data`).
- **Stateless Execution**: Writes no state files to disk.

## Installation

```bash
dsh plugin --profile <name> add dsh-grant-check
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## Tools & Checklists

- **`grant_check`**: Evaluates proposal plain text and optional budget JSON against the bundled or custom checklist.
- **`checklists/nsfc.json`**: Unofficial built-in example checklist; pass `checklistPath` to use your own funder checklist.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.2`
- **Permissions**: `tools:register`

## Boundaries & License

Lexical pre-submission checklist only—no PDF/DOCX parsing, no verification of factual accuracy, seals, or scans, not legal/financial/funder advice, and a `100/100` score does not guarantee acceptance. Licensed under Apache-2.0.
