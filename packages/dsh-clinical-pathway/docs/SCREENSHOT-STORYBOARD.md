# dsh-clinical-pathway Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-clinical-pathway` and confirm `pathway_check` and `pathway_variance` appear in the tool list.
2. **Completeness & Order Check**: Run `pathway_check` on a sample pathway/actual pair showing missing required steps, `orderIssues`, and `ok: false`.
3. **Day Variance & Reason Placeholders**: Run `pathway_variance` with `toleranceDays: 1` highlighting `delayed` steps, `reasonPlaceholder`, `unexplained`, and `totalDelayDays`.
