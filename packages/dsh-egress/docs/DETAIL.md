# Egress policy — detail

`dsh-egress` answers one question before an agent reaches the network: **is this destination allowed, denied, or does it need a human decision?** It returns a decision and appends a JSONL audit record.

## What is implemented

- Policy parsing and normalization.
- Exact, wildcard (`*.example.org`), and root wildcard (`*`) domain matching.
- Method, scheme, port, and path-prefix filters.
- Deny > ask > allow precedence, then the policy default.
- JSONL audit with timestamp, action, URL, host, method, matched rule ids.
- Audit summary by action, host, method, and recent records.

## What is not implemented

- No transparent proxy, DNS interception, or shell-subprocess enforcement.
- No signature or tamper-evidence on the audit file yet (append-only JSONL only).
- No UI.

## Files

- `lib/logic.js` — pure policy logic, covered by tests.
- `index.js` — DSH Host plugin registration using `defineTool`.
- `.dsh-egress/policy.json` — default policy path.
- `.dsh-egress/audit.jsonl` — default audit path.
