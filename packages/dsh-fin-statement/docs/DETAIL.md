# Financial statement — detail

`dsh-fin-statement` is a small pure-arithmetic layer over a statement object. It is deliberately narrow: two identities, three ratios, and a short anomaly list.

## Implemented

- Field normalization: numbers, numeric strings, single line-item objects, and arrays of line items; sums rounded to cents; missing vs unusable fields tracked separately.
- `checkStatement`: `assets = liabilities + equity` and `netIncome = revenue - expenses`, absolute tolerance (default `0.01`), per-check detail, severity summary, and `ok`.
- `ratios`: debt ratio, net margin, expense ratio, guarded against zero/missing denominators; derives net income when absent.
- `anomalies`: negative equity/values, liabilities without assets, zero revenue, net loss, plus the base identity findings.
- `statement_check` and `statement_ratios` Host tools with inline or file-path input.

## Not implemented

- No period comparison, trend analysis, or variance against budget.
- No currency conversion, consolidation, minority interest, or segment reporting.
- No cash-flow statement, equity roll-forward, or balance-sheet detail mapping.
- No GAAP/IFRS validation, audit sampling, or source-document tie-out.
- No persistence, database, or UI.

## Files

- `lib/logic.js` — pure statement logic (`sumValue`, `normalizeStatement`, `checkStatement`, `ratios`, `anomalies`).
- `test/logic.test.js` — 11 `node:test` cases.
- `index.js` — registers `statement_check` and `statement_ratios` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
