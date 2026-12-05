# Multi-model vote — detail

`dsh-multi-model` records answers from several models, clusters equivalent answers, and scores the result by effective weight.

## Implemented

- Answer normalization: model name fallback, confidence clamped to 0..1 (default 0.5), weight default 1 and repaired when invalid.
- `collectVote` as a pure append (does not mutate its input); blank answers are ignored.
- Case- and whitespace-insensitive answer clustering.
- Effective weight = weight × confidence per answer, aggregated per cluster.
- Weighted confidence per cluster and relative share of total effective weight.
- Winner, agreement, disagreement, total weight, and unique model list.
- Summary with consensus labels (`unanimous`, `strong`, `lean`, `split`, `none`), dissent list, and a one-line explanation.
- Atomic JSON persistence for `vote_collect`; read-only `vote_tally`.

## Not implemented

- No truth verification, cross-checking, or factuality scoring.
- No duplicate-voter detection, model authentication, or ballot signing.
- No answer summarization or semantic clustering; only normalized text equality.
- No history, audit trail, or UI.
- No automatic model calls.

## Files

- `lib/logic.js` — pure collection, tally, and summary, covered by tests.
- `index.js` — DSH Host plugin using `defineTool`.
- `.dsh-vote/votes.json` — default vote store.
