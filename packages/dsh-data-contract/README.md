# dsh-data-contract

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Compact data contracts for JSON files: validate objects or arrays of objects against field rules, and diff two contract versions before rollout.

## Tools

- `contract_validate` — validate `data` or `dataPath` against `contract` or `contractPath`. Returns findings and a category summary.
- `contract_diff` — compare two contracts (`a`/`aPath` vs `b`/`bPath`). Returns added, removed, and changed fields.

## Contract format

```json
{
  "name": "users",
  "fields": {
    "id": { "type": "integer", "required": true, "min": 1 },
    "email": { "type": "string", "required": true, "pattern": "^[^@]+@[^@]+$" },
    "role": { "type": "string", "enum": ["admin", "member"] },
    "score": { "type": "number", "min": 0, "max": 1 },
    "active": { "type": "boolean" }
  }
}
```

`min`/`max` apply to numbers and integers, `pattern` to strings, and `enum` to scalar values. A required field that is missing, `null`, or an empty string is reported as `missing`.

## State files

- `.dsh-data-contract/contract.json` — default contract used by `contract_validate`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-data-contract
```

## Limitation

This release validates top-level fields only. It does not support nested contracts, JSON Schema documents, coercion, uniqueness, cross-field rules, or writing repaired data. Unknown fields are ignored rather than rejected.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
