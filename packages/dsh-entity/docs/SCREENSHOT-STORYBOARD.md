# dsh-entity Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-entity` and verify `entity_resolve` and `entity_merge` are registered.
2. **Cluster Duplicates**: Run `entity_resolve` on sample contact records showing pairwise scores and transitive `clusters`.
3. **Merge Canonical Entities**: Run `entity_merge` displaying canonical entities, collected aliases, and unmatched IDs.
