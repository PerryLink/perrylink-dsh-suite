# dsh-grant-check

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A checklist checker for grant applications. It reads the application text (and optionally structured budget data), then reports missing sections, missing required wording, placeholders, and budget lines that do not add up. It is a pre-submission checklist, not a funder's decision.

## Tools

- `grant_check` — takes `text` or `textPath`, optional `data` or `dataPath` for the budget, and optional `checklistPath`; returns `findings` and a `summary` with passed/failed/skipped counts and a score.

## Built-in checklist

`checklists/nsfc.json` contains eight example items in the style of an NSFC general-program application:

| Rule | Type | Checks |
|---|---|---|
| NSFC-01 | section | 立项依据 (rationale, ≥80 chars of body text) |
| NSFC-02 | section | 研究内容 (research content, ≥60 chars) |
| NSFC-03 | section | 研究基础 (research basis, ≥40 chars) |
| NSFC-04 | sum | 预算 (budget line items sum to the stated total) |
| NSFC-05 | regex | 伦理 (ethics review / committee / consent) |
| NSFC-06 | regex | 时间线 (schedule or dated milestones) |
| NSFC-07 | section | 参考文献 (references) |
| NSFC-08 | regex | 签字盖章 (signature / official seal) |

The file is an **example**, not an official NSFC or institutional requirement. Copy it and adapt the rules to your funder.

## Checklist format

```json
{
  "id": "my-grant",
  "name": "My funder checklist",
  "version": "0.1.0",
  "rules": [
    { "id": "S1", "type": "section", "section": "立项依据", "aliases": ["研究背景"], "minChars": 100, "severity": "high", "message": "缺少立项依据" },
    { "id": "R1", "type": "regex", "mode": "required", "pattern": "伦理审查", "severity": "high", "message": "缺少伦理审查" },
    { "id": "R2", "type": "regex", "mode": "forbidden", "pattern": "TODO|待补充", "severity": "medium", "message": "存在占位符" },
    { "id": "B1", "type": "sum", "itemsField": "budget.items", "totalField": "budget.total", "amountKeys": ["amount", "金额"], "tolerance": 0.01, "severity": "high", "message": "预算合计不一致" }
  ]
}
```

- `section` — the section name (or alias) must appear at the start of a line, optionally after Markdown/numbering prefixes. If `minChars` is set, the body is counted until the next heading-like line; an inline heading such as `立项依据：……` also counts its same-line text.
- `regex` — `required` reports a missing pattern; `forbidden` reports each match with a line number.
- `sum` — reads `itemsField` (an array) and `totalField`; each item may carry an amount under any `amountKeys` name. A difference beyond `tolerance` is a finding. Missing data is reported as `no-data` and counts as skipped, not failed.

Budget data example for the built-in rule:

```json
{
  "budget": {
    "items": [
      { "name": "设备费", "amount": 120000 },
      { "name": "材料费", "amount": 80000 }
    ],
    "total": 200000
  }
}
```

## State files

This plugin writes no state. It only reads the text, optional data JSON, and the checklist.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-grant-check
```

## Limitation

Checks are lexical: a section is "present" when its heading or name appears, and `minChars` is a rough body-length heuristic, not a content-quality judgment. The plugin does not parse PDF/DOCX (convert first), does not verify the truth of references, ethics approvals, signatures, or dates, and cannot see sealed or scanned pages. Regex and section rules can both produce false positives and false negatives. The built-in checklist is an example and carries no official status; findings are not legal, financial, or funder advice, and a `100/100` score does not mean an application will be accepted.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
