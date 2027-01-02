# dsh-egress Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-egress` and verify `egress_check` and `egress_audit` are registered.
2. **Evaluate Outbound URL**: Run `egress_check` against `.dsh-egress/policy.json` showing `allow`, `ask`, and `deny` decisions with matched rule IDs.
3. **Audit Summary**: Run `egress_audit` to display action counts, top hosts, and recent JSONL audit entries.
