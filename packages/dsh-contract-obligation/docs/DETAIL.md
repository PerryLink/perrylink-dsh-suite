# Contract obligations — detail

`dsh-contract-obligation` converts unstructured contract text into a small, reviewable obligation ledger. The ledger is plain JSON so a person can inspect or hand-edit it.

## Implemented

- Clause segmentation by line plus `。；;！？!?` and English sentence boundaries, with 1-based line numbers.
- Obligation signals: 应/须/负责 and English shall/must/required/responsible/undertakes/agrees, with exclusion rules for common false positives (供应, 响应, 适应, 应用, 应急, …).
- Deadline detection: `within N days`, `N business days`, `N日内`/`N个工作日内`, `YYYY年M月D日`, `YYYY-MM-DD`, `M月D日`, and `by March 1, 2026`.
- Party detection for common Chinese and English contract roles.
- `parseDeadline` normalization to `YYYY-MM-DD`, including relative deadlines anchored at a supplied base date.
- `ledgerAdd`: immutable append, sequential `OBL-0001` ids, duplicate skipping, `dueAt` computation, status preservation.
- `ledgerDue`: open-item filter, overdue inclusion, `daysLeft`, default 14-day window, stable ordering.
- `obligation_extract` and `obligation_ledger` Host tools.

## Not implemented

- No semantic/NLI extraction; paraphrased duties are missed.
- No cross-reference or definition resolution (e.g. "the Supplier" defined in an annex).
- No business-day calendar, holidays, or timezone handling.
- No notifications, background reminders, or status transitions (`done`/`waived` must be set in the ledger).
- No PDF/DOCX/OCR ingestion and no legal analysis.
- No ledger hash chain or signature.

## Files

- `lib/logic.js` — pure extraction, deadline, and ledger logic.
- `test/logic.test.js` — 8 `node:test` cases.
- `index.js` — registers `obligation_extract` and `obligation_ledger` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `.dsh-contract/ledger.json` — default ledger path (workspace-relative).
- `locale/en.json`, `locale/zh.json` — plugin title and description.
