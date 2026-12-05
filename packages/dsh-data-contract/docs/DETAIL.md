# Data contract — detail

`dsh-data-contract` checks a JSON object or array of objects against a compact field contract, and compares two contract versions.

## What is implemented

- Contract normalization with defensive defaults for malformed input.
- Field types: `string`, `number`, `integer`, `boolean`.
- Required fields, numeric `min`/`max`, string `pattern`, scalar `enum`.
- Validation of an inline object, an inline array, or a JSON file (array or object).
- Per-field findings with record indexes for arrays, plus a category summary.
- Contract diff: added, removed, and changed fields with per-key change lists.

## What is not implemented

- No nested object or array field validation.
- No JSON Schema import/export, coercion, or type inference.
- No automatic repair or file rewriting.
- Unknown data fields are ignored; the contract does not reject extra keys.

## Files

- `lib/logic.js` — pure validation and diff logic, covered by tests.
- `index.js` — Host plugin registering `contract_validate` and `contract_diff`.
- `.dsh-data-contract/contract.json` — default contract path.
