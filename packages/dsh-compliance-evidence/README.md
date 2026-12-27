# dsh-compliance-evidence

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Turn audit records into a compliance evidence pack. Records are mapped to eight starter controls across SOC 2, ISO 27001, and MLPS (等保 2.0); every evidence item carries a SHA-256 of its source record, the pack carries a digest of the item list, and incomplete controls are reported as gaps.

## Tools

- `evidence_collect` — scan `evidenceDir` for `*.jsonl`, map records to controls, and return the pack (`items`, `sha256`, counts, `gaps`, `markdown`). Optional `controlsPath` overrides the built-in controls; optional `outputPath` writes the pack JSON.
- `evidence_gaps` — read an evidence pack from `evidencePath` and report covered, partial, and missing controls. Optional `controlsPath` overrides the controls stored in the pack.

## Evidence record format

Each JSONL line is one record. Mapping uses the `type`, `action`, `evidenceType`, or `types` field:

```json
{ "ts": "2026-12-05T10:00:00Z", "type": "login_event", "actor": "alice", "outcome": "success" }
```

Controls declare `id`, `framework`, `title`, and the `evidenceTypes` that count as evidence. `lib/logic.js` exports `defaultControls()`; a custom file may be either a bare array or `{ "controls": [...] }`.

## Output

The evidence pack contains one item per matching control/evidence-type pair:

```json
{
  "version": 1,
  "generatedAt": "2026-12-05T10:00:00.000Z",
  "controls": [{ "id": "SOC2-CC6.1", "framework": "SOC2", "title": "Logical access and least privilege", "evidenceTypes": ["access_review"] }],
  "items": [{ "controlId": "SOC2-CC6.1", "evidenceType": "access_review", "sha256": "…", "actor": "alice" }],
  "sha256": "…",
  "gaps": { "total": 8, "covered": 1, "incomplete": 7, "gaps": [] }
}
```

## State files

No state file is written unless `outputPath` is passed to `evidence_collect`. `evidence_gaps` only reads. The default control file suggestion is `.dsh-compliance-evidence/controls.json`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-compliance-evidence
```

## Limitation

This is an evidence organizer, not a certification or audit opinion. The eight starter controls are examples, not a complete SOC 2, ISO 27001, or 等保 control set, and `evidenceTypes` are all-required rather than alternative. Records are trusted as supplied; the hashes prove only that a record did not change after collection, not that the event happened. There is no access control, signing, timestamp authority, or retention enforcement.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
