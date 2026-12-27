# dsh-check-engine

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A declarative rule-pack engine for document and JSON checks. It replaces "one regulation = one plugin" with **one engine + data-only packs**, and emits findings plus optional SARIF 2.1.0.

## Tools

- `check_run` — run a built-in or custom pack against `text` or `data`; returns findings, severity counts, and optional SARIF.
- `check_packs` — list built-in packs (`tender`, `ehs`) and additional `*.json` packs.

## Pack format

```json
{
  "id": "my-pack",
  "name": "My checklist",
  "version": "0.1.0",
  "rules": [
    { "id": "A-1", "type": "regex", "mode": "required", "severity": "high", "pattern": "投标函", "message": "缺少投标函" },
    { "id": "A-2", "type": "regex", "mode": "forbidden", "severity": "high", "pattern": "TODO", "message": "存在占位符" },
    { "id": "A-3", "type": "field", "field": "bidder.name", "required": true, "severity": "high", "message": "缺少投标人" }
  ]
}
```

Rule modes:

- `required` — the pattern must appear; missing → finding.
- `forbidden` — the pattern must not appear; match → finding.
- `extract` — report matches as `info` (useful for amounts/dates).

Field rules support `required`, `min`, `max`, `equals`, and `pattern`.

## Examples

```sh
# built-in tender pack, inline text
check_run { "packId": "tender", "text": "投标函……投标保证金 20 万元……" }

# custom pack + JSON object + SARIF
check_run { "packPath": "./packs/my.json", "data": { "bidder": { "name": "Acme" } }, "format": "sarif" }
```

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-check-engine
```

## Test

```sh
node --test test/*.test.js
```

## Limitation

Findings are prompts for human review, not legal, medical, or regulatory conclusions. The built-in packs are examples, not complete checklists.

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
