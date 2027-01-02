# dsh-llm-jury Market Overview (EN)

## Positioning

Collect multi-model votes in `.dsh-vote/votes.json` and run confidence-weighted (`weight × confidence`) tallying, consensus labeling, and dissent reporting in DSH.

## Key Workflows

- **Structured Vote Collection**: Append `{ model, answer, confidence, weight? }` via `vote_collect` with atomic file replacement and non-blank validation.
- **Weighted Tally & Dissent**: Run read-only `vote_tally` to cluster equivalent answers (case- and whitespace-insensitive) and compute winner share, `agreement`, `disagreement`, dissent entries, and consensus label (`unanimous`, `strong`, `lean`, `split`, `none`).

## Explicit Boundaries

- Arithmetic on self-reported values only; not a truth signal or oracle.
- Does not verify answer accuracy, detect double voting, or authenticate model identities.
