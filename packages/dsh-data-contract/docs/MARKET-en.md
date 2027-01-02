# dsh-data-contract Marketplace Details (English)

## What It Solves
Validates JSON objects or arrays against compact field contracts and diffs two contract versions before schema rollout.

## Core Tools
- `contract_validate`: Checks `integer`/`number`/`string`/`boolean`, `required`, `min`/`max`, `pattern`, and `enum` rules against `.dsh-data-contract/contract.json` or an inline contract, returning `findings` and a category summary.
- `contract_diff`: Compares two contract versions and lists added, removed, and changed fields.

## Security & Boundaries
Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only. Validates top-level fields only and ignores unknown fields.
