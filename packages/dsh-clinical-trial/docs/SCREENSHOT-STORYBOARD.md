# dsh-clinical-trial Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-clinical-trial` and verify `trial_check` and `trial_summary` are registered.
2. **Checklist & Date Pre-Check**: Run `trial_check` on a sample trial JSON showing missing docs, consent-before-ICF flag, and SAE reporting gap.
3. **Completeness Summary**: Run `trial_summary` to display completeness %, missing document list, and severity counts.
