# Profile migration — detail

`dsh-profile-migrate` separates "what would change" from "apply the change" for profile plugin sets. Both inputs are plain JSON documents supplied by the caller.

## Implemented

- `exportProfile(input)`: array shorthand or `{ version, plugins, settings }`, plugin defaults, last-duplicate-wins, stable order.
- `validateProfile(input)`: root/version/plugins/plugin fields/settings errors with JSON paths.
- `importPlan(exported, current)`: disjoint `added`, `removed`, `changed`, `conflict`, `unchanged` buckets; key-order-insensitive config comparison; settings diff.
- `applyPlan(current, plan)`: adds, removes, and updates; conflict entries stay at the current version.
- Tools: `profile_export`, `profile_import`, `profile_check`.

## Not implemented

- No access to the live DSH profile store or credential material.
- No plugin download, version solving, or dependency ordering.
- No backup, rollback, merge of settings subtrees, or conflict UI.
- Conflicting versions are reported but never auto-resolved.

## Files

- `lib/logic.js` — pure normalization, validation, planning, and apply logic.
- `index.js` — Host plugin registration with `defineTool`.
- `test/logic.test.js` — `node:test` coverage for the pure logic.
