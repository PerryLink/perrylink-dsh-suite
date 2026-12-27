# dsh-contract-obligation

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local clause scanner and deadline ledger. It extracts clauses that carry an obligation or a deadline, guesses the responsible party, normalizes dates where possible, and stores items in a JSON ledger you can query for what is due soon.

## Tools

- `obligation_extract` — takes `text` or `textPath`; returns each obligation with `party`, `obligation`, `deadline`, `clause`, and `line`. Read-only.
- `obligation_ledger` — takes `action` (`add`, `list`, `due`) and optional `ledgerPath`; `add` also takes `items` or `text`/`textPath`, `due` takes `now` and `days`.

## Extraction rules

A clause is kept when it contains one of:

- Chinese obligation wording: `应`, `应当`, `须`, `必须`, `负责` (common non-obligation words such as 供应, 响应, 适应, 应用, 应急 are excluded);
- English obligation wording: `shall`, `must`, `is required to`, `is responsible for`, `undertakes to`, `agrees to`;
- a relative deadline: `within 30 days`, `15 business days`, `30日内`, `3个工作日内`;
- an absolute date: `2026年3月1日`, `2026-03-01`, `March 1, 2026`.

Clauses are split at `。；;` and at English sentence boundaries; the reported `line` is 1-based. A clause whose only signal is a date is kept only when it is at least 12 characters long, which filters out bare date headings. The responsible party is the first match among 甲方/乙方/丙方/买方/卖方/供应商/… or Party A/Buyer/Seller/Supplier/…; when no party is named, `party` is an empty string.

`deadline` is the deadline expression as written. Absolute dates and anchored relative deadlines also receive a `dueAt` (`YYYY-MM-DD`) when they enter the ledger.

Ledger items look like:

```json
{
  "id": "OBL-0001",
  "party": "乙方",
  "obligation": "完成设备交付",
  "deadline": "2026年3月1日",
  "dueAt": "2026-03-01",
  "clause": "乙方应于2026年3月1日前完成设备交付。",
  "line": 2,
  "status": "open",
  "addedAt": "2026-01-01T00:00:00.000Z"
}
```

`add` skips duplicates (same party + obligation + deadline) and keeps the original ledger untouched. `due` returns open items whose `dueAt` is within the next `days` days (default 14), including overdue items, sorted by `daysLeft`.

## State files

| Path | Purpose |
|---|---|
| `.dsh-contract/ledger.json` | Default ledger. Created on the first `add`; `list`/`due` tolerate a missing file. |

The path can be overridden per call with `ledgerPath`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-contract-obligation
```

## Limitation

Extraction is regex-based, so it misses paraphrased obligations and can capture clauses that are not duties in context. Party attribution uses the first named party, which is wrong for joint obligations, defined-term aliases, or clauses that switch parties mid-sentence. Relative deadlines are anchored at the time the item is added, and business days are counted as calendar days. `due` is a read-time filter only: it does not schedule reminders, send notifications, or mark items done — status is whatever the ledger stores. There is no PDF/DOCX/OCR support, no signature validation, and no legal analysis. Treat the output as a checklist to verify against the signed contract, not as legal advice.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
