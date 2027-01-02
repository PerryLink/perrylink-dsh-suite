# Screenshot Storyboard — dsh-approval-rules

## Shot 1: Inspect Active Rules
- Run `approval_rules` to display `.dsh-approval/rules.json` filters (`tool`, `risk`, `amountOver`).

## Shot 2: Deny-First Evaluation
- Call `approval_evaluate` with a high-risk transfer exceeding `amountOver`, highlighting `deny` winning over a broader `allow` rule.

## Shot 3: Default Safe Fallback
- Call `approval_evaluate` on an unmatched tool and show the default `ask` decision.
