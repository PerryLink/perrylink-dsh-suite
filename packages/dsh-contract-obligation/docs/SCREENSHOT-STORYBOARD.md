# dsh-contract-obligation Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-contract-obligation` and confirm `obligation_extract` and `obligation_ledger` are registered.
2. **Extract Clauses**: Run `obligation_extract` on a bilingual contract snippet showing `party`, `obligation`, `deadline`, and `line`.
3. **Track Due Items**: Run `obligation_ledger` with `action: "add"` followed by `action: "due"` to view upcoming and overdue entries sorted by `daysLeft`.
