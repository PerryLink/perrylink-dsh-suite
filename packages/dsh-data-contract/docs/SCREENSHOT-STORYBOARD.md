# dsh-data-contract Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-data-contract` and verify `contract_validate` and `contract_diff` are registered.
2. **Validate JSON Data**: Run `contract_validate` on sample user records showing `missing`, range, and `pattern` findings with category counts.
3. **Diff Two Contracts**: Run `contract_diff` on `v1.json` vs `v2.json` highlighting added, removed, and changed fields.
