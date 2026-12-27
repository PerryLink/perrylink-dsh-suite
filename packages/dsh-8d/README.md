# dsh-8d

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A completeness checker for 8D/CAPA reports. It scans each of the eight disciplines and looks for the key elements a reviewer expects — a team and leader, a quantified problem, interim containment, a verified root cause, permanent corrective action, validation data, recurrence prevention, and team recognition — then reports what is missing.

## Tools

- `eightd_check` — accepts `input` (object with `d1`–`d8`), `inputPath` (JSON file), `text` (plain text), or `textPath`; returns per-step status, `findings`, and a `summary` with pass/partial/missing counts, severity counts, a 0–100 score, and `ready`.
- `eightd_template` — returns a Markdown 8D template and the key-element guide used by the checker.

## Input

```json
{
  "d1": "成立跨部门团队，组长张三，成员来自质量、生产、工程，已明确分工。",
  "d2": "2026-01-05 A 产线发现不良，不良率 2.3%，共 120 件，客户投诉批次 L-2026-01。",
  "d3": "隔离库存与在制品 300 件，暂停出货，责任人李四，完成日期 2026-01-06。",
  "d4": "5Why 与鱼骨图确认根因为来料硬度超差，已复现验证，并分析逃逸点。",
  "d5": "更换供应商并加严检验，评估备选方案与风险，责任人王五，完成日期 2026-02-01。",
  "d6": "已实施新检验标准，验证连续三批合格，不良率降至 0.1%，问题关闭。",
  "d7": "更新控制计划与 FMEA，横向展开到类似产品线，预防再发。",
  "d8": "团队获得表彰与祝贺，项目关闭，总结经验教训。"
}
```

Each value may also be an array or a nested object; keys are flattened into text so `{ "team": ["质量", "生产"], "leader": "张三" }` is searchable. Plain text is split on headings such as `D1`, `D1:`, `**D2**`, or `D-3`.

## Checks

| Step | Key elements |
|---|---|
| D1 | team, leader/champion, cross-functional members, roles |
| D2 | problem statement, quantified impact, when/where, customer or business impact |
| D3 | interim containment, inventory/WIP, shipment/customer, owner and due date |
| D4 | root cause, analysis method (5Why/fishbone), cause verification, escape point |
| D5 | permanent corrective action, options considered, risk, owner and due date |
| D6 | implemented, validated, effectiveness data, closure |
| D7 | recurrence prevention, system/document update (FMEA, control plan), read-across, lessons |
| D8 | recognition, formal closure, lessons learned, team |

Keyword matching is deliberately lexical. A report can pass with vague wording, and a well-written report can miss a keyword.

## State files

This plugin writes no state and makes no network calls. It reads only the optional `inputPath` or `textPath` file.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-8d
```

## Limitation

This is a **completeness screen, not a quality or audit verdict**. It does not read attachments, verify test data, check whether a root cause is actually correct, or confirm that containment protected customers. Keyword and length heuristics can produce both false positives and false negatives, and the 0–100 score measures presence of expected elements only. Customer-specific 8D forms, automotive (IATF 16949) or medical-device CAPA requirements are not implemented; use your customer's official form and a qualified quality engineer for the real review.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
