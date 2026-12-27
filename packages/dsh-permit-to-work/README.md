# dsh-permit-to-work

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Offline permit-to-work checking. It reads a permit JSON record, verifies required fields, the controls expected for common high-risk work, required approvals, and the validity window, then records approvals into a local JSON file when asked.

## Tools

- `permit_check` — takes `permit` or `permitPath`, plus optional `now`; returns `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals`, and `summary`.
- `permit_approve` — takes `permitPath`, `approval`, and optional `outPath`; records one approval and returns the updated check decision. Without `outPath` it updates `permitPath` in place.

## Permit shape

```json
{
  "id": "PTW-1001",
  "type": "hot-work",
  "applicant": "Li Wei",
  "area": "Bay 3",
  "start": "2026-06-15T08:00:00.000Z",
  "end": "2026-06-16T08:00:00.000Z",
  "hazards": ["ignition", "hot surfaces"],
  "controls": ["Fire watch posted", "Fire extinguisher on site", "Gas test completed"],
  "approvals": [
    { "role": "area-authority", "name": "Wang", "at": "2026-06-14T09:00:00.000Z" },
    { "role": "safety", "name": "Chen", "at": "2026-06-14T10:00:00.000Z" }
  ],
  "status": "approved"
}
```

## Checks

- Required fields: `id`, `type`, `applicant`, `area`, `start`, `end`, `status`; `hazards`, `controls`, and `approvals` must be arrays.
- High-risk types with built-in control expectations: `hot-work`, `confined-space`, `working-at-height`, `electrical`, `excavation`, and `lifting`. Control text is matched case-insensitively against English and Chinese aliases (for example "fire watch" / "监火", "gas test" / "气体检测").
- Required approvals: area authority and safety. A role matches its aliases (for example "safety officer" or "安全员").
- Validity: `start` must precede `end`; the decision is `pending` before `start`, `expired` after `end`, and `blocked` while inside the window if a high/critical finding remains.
- Status values: `draft`, `pending`, `approved`, `active`, `suspended`, `closed`, `cancelled`.

`approvePermit` allows recording an approval while other required approvals are still missing, but rejects duplicate roles, future-dated approvals, expired or terminal permits, invalid dates, and permits blocked by missing controls. It never mutates the input object; a pending/draft permit becomes `approved` once all required approvals are present and no high/critical finding remains.

## State files

`permit_check` writes no state. `permit_approve` reads `permitPath` and writes the updated permit to `outPath`, or back to `permitPath` when `outPath` is omitted.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-permit-to-work
```

## Limitation

This is a **checklist and record-keeping helper**, not a permit-issuing system and not legal, regulatory, or safety approval. The high-risk control sets and the area-authority/safety approval roles are built-in examples; they do not represent any jurisdiction, site, or standard, and they may be incomplete or wrong for your operation. Control and role matching is lexical substring matching, so wording can create false positives and false negatives. The plugin does not verify signatures, training records, gas-meter readings, isolation certificates, attachments, or who actually approved anything; it does not authenticate users. Dates are parsed by JavaScript and compared in UTC; timestamps without a zone may be interpreted locally. It has no live connection to an EHS, MES, or access-control system. Use the site's official permit procedure and a competent person's judgment.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
