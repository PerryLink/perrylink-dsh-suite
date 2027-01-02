# Screenshot Storyboard — dsh-claim-review

## Shot 1: Single Claim Pre-Review
- Call `claim_check` on a claim missing a required document and exceeding `maxAmount`, highlighting `ok: false` and severity badges.

## Shot 2: Custom Rules Override
- Re-run `claim_check` with a custom `rulesPath` specifying `diagnosisWhitelist` and `maxSubmissionLagDays`.

## Shot 3: Batch Summary
- Call `claim_summary` on a batch JSON file to display pass rate and severity counts.
