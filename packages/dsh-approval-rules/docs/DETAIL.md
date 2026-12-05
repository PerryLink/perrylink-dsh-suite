# Approval rules — detail

`dsh-approval-rules` answers one question before a tool call: **allow, ask, or deny?** It returns a decision plus the matched rules, and leaves enforcement to the caller.

## Implemented

- Rule normalization with `tool`, `risk`, and `amountOver` filters.
- Anchored tool globs (`*`, `?`), case-insensitive.
- Risk as a minimum level: low < medium < high < critical.
- Exclusive amount threshold (`amount > amountOver`).
- Deny > ask > allow precedence, then declaration order.
- Safe `ask` default when no rule matches.
- Validation for missing/duplicate ids, invalid actions, risks, tool filters, and amounts.
- Invalid rules are ignored during evaluation rather than granting access.

## Not implemented

- No interception of real tool calls, blocking, or approval UI.
- No approval receipts, signatures, expiry, or four-eyes workflow.
- No automatic risk classification.
- No UI.

## Files

- `lib/logic.js` — pure rule matching, precedence, and validation, covered by tests.
- `index.js` — DSH Host plugin using `defineTool`.
- `.dsh-approval/rules.json` — default rule path (read-only).
