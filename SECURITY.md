# Security

Independent community project — **not affiliated with DeepSeek**.

## Reporting

Open a private security advisory on this repository, or contact the maintainer through the GitHub profile. Do not include secrets, session logs, or customer data in a public issue.

## Data handling

- No package makes outbound network requests.
- State written by a package defaults to a `.dsh-*/` path in the current workspace or the path passed by the caller.
- `dsh-egress` records URLs and decisions in a JSONL audit; treat that file as sensitive.
- `dsh-audit-stream` is a hash-chained JSONL, not a signed or remote-anchored log.
- `dsh-agent-identity`, `dsh-tenant`, `dsh-claim-review`, `dsh-data-contract`, `dsh-fraud`, and `dsh-permit-to-work` may process identifiers or personal data; review the applicable policy before use.

## Trust model

These packages are tools, not enforcement boundaries. A tool that skips `dsh-egress`, `dsh-agent-identity`, or `dsh-tenant` is not blocked by the package. For hard enforcement, use DSH approval/permission mechanisms in addition to these tools.

## Dependencies

No runtime dependencies beyond packages shipped with DSH. `defineTool` resolves from the DSH installation. Tests use Node's built-in `node:test`.
