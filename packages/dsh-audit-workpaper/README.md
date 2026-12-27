# dsh-audit-workpaper

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A local workpaper store for audit and assurance fieldwork: accounts, samples, evidence, and conclusions in one JSON record. It checks structural completeness, broken cross-references, duplicate ids, and whether audited accounts have samples — then exports a reviewable Markdown sheet or a CSV coverage table.

## Tools

- `workpaper_create` — create or replace a workpaper; normalizes accounts, samples, evidence ids, and conclusions.
- `workpaper_check` — report errors and warnings plus coverage counts.
- `workpaper_export` — write Markdown (all sections) or CSV (account coverage) and return the content.

## Workpaper format

```json
{
  "id": "wp-2025",
  "period": "2025",
  "accounts": [{ "code": "1000", "name": "Cash", "amount": 120000, "material": true }],
  "samples": [{ "id": "S-1", "account": "1000", "amount": 5000, "evidenceIds": ["E-1"] }],
  "evidence": [{ "id": "E-1", "type": "file", "ref": "evidence/bank.pdf" }],
  "conclusions": [{ "account": "1000", "text": "Cash is fairly stated" }]
}
```

## Checks

- **Completeness** — id, period, accounts, and at least one sample are errors; missing evidence and conclusions are warnings.
- **Cross-index** — sample accounts and evidence ids must exist; account, sample, and evidence ids must be unique.
- **Coverage** — every audited account needs a sample. Audited accounts are the ones flagged `material`, else those at or above `materiality`, else all accounts.

## State file

- `.dsh-audit-wp/workpapers.json` — default store, `{ "version": 1, "workpapers": [...] }`.
- `.dsh-audit-wp/exports/` — default export directory.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-audit-workpaper
```

## Limitation

This is a structured checklist, not an audit opinion or a substitute for professional judgment. It does not read source documents, verify that evidence exists, test balances, or apply sampling methodology (random, stratified, MUS). Amounts are unvalidated JSON numbers with no currency or rounding rules. The JSON store is local and unlocked. Findings are prompts for a human reviewer.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
