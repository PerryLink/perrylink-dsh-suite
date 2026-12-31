# dsh-pia-review

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A PIPL/GDPR screening tool for personal-data processing plans. It takes a short plan description and returns risk findings, missing controls, concrete recommendations, and an eight-item privacy checklist. It is meant to make a review conversation concrete before a lawyer or DPO is involved.

## Tools

- `privacy_assess` — takes `input` or `inputPath` (a JSON plan) and returns `risk`, `score`, `findings` (high/medium/low), `missingControls`, `recommendations`, and a normalised `summary`.
- `privacy_checklist` — returns the eight-item control checklist with evidence to request and the legal anchor for each item.

## Input

```json
{
  "dataTypes": ["姓名", "邮箱", "人脸模板"],
  "purpose": "门禁通行与访客管理",
  "retentionDays": 365,
  "crossBorder": { "countries": ["SG"], "mechanism": "标准合同 SCC" },
  "consent": { "level": "explicit", "evidence": "opt-in 2026-01-01 v3", "separate": true },
  "thirdParties": [{ "name": "门禁设备商", "dpa": true, "crossBorder": false }]
}
```

Fields may be omitted. `consent` accepts `true`/`false`, a level string (`none`, `implied`, `explicit`, `written`, `unknown`), or an object. `crossBorder` accepts a boolean, a mechanism string, or `{ countries, mechanism, required }`. `thirdParties` accepts strings, objects, or a count. Unknown values are normalised rather than rejected.

## What is checked

- Missing data inventory, purpose, consent/lawful basis, retention period.
- Sensitive personal information without separate consent (biometrics, health, financial accounts, specific identity, location, religion, minors under 14).
- Cross-border transfers without destinations or a recognised path (security assessment, standard contract, certification, adequacy).
- Third parties without a data processing agreement, including cross-border chains.
- DPIA triggers for sensitive data, cross-border transfers, and entrusted processing.

## State files

This plugin writes no state and makes no network calls. It reads only the optional `inputPath` JSON file.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-pia-review
```

## Limitation

The assessment is a **screening aid, not legal advice**. It sees only the fields supplied to it: it cannot verify consent records, contracts, security measures, retention jobs, or the accuracy of the plan. Keyword-based sensitive-data detection will miss unusual wording and may over-match some terms. Scores are a heuristic for prioritising review, not a compliance certification, and a high score does not prove compliance with PIPL, GDPR, or any other law. For a real processing activity, consult a qualified privacy lawyer or DPO and complete a jurisdiction-specific DPIA.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
