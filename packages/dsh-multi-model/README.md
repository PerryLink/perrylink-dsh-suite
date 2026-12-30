# @perrylink/dsh-multi-model

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

> **Naming isolation & migration notice:** To avoid npm bare-name collisions, this package is scoped as `@perrylink/dsh-multi-model` (the directory stays `packages/dsh-multi-model` and the Cordis plugin row keeps `id: dsh-multi-model`).

Collect answers from several models, tally them with weights and confidence, and surface agreement and disagreement. The plugin stores votes in JSON and computes the tally locally.

## Tools

- `vote_collect` — append one `{ model, answer, confidence, weight? }` to a question in `.dsh-vote/votes.json`; blank questions and blank answers are rejected.
- `vote_tally` — cluster equivalent answers and report the winner, effective-weight share, agreement, disagreement, and dissent. Tallies one question or every stored question.

## Vote format

```json
{
  "version": 1,
  "votes": [
    {
      "question": "Should we ship the release?",
      "answers": [
        { "model": "alpha", "answer": "Yes", "confidence": 0.9, "weight": 1 },
        { "model": "beta", "answer": "No", "confidence": 0.6, "weight": 2 }
      ]
    }
  ]
}
```

- `confidence` — 0..1, default `0.5`.
- `weight` — non-negative, default `1`.
- Effective weight is `weight × confidence`; answers are grouped case- and whitespace-insensitively.
- `agreement` is the winning group's effective-weight share; `disagreement` is `1 - agreement`.
- Consensus labels: `unanimous` (one group), `strong` (≥ 75%), `lean` (≥ 50%), `split` (< 50%), `none` (no answers).

## State files

Writes `.dsh-vote/votes.json` (atomic replace) by default. `vote_collect` creates the file and one bucket per question; `vote_tally` only reads. Use `path` for another file.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-multi-model
```

## Limitation

The tally is arithmetic on self-reported data, not a truth signal. It does not verify answers, detect a model voting twice, authenticate model names, correlate answers across models, or prove that a model actually produced an answer. Confidence and weight are self-reported and may be inflated. Treat the result as a structured summary for human review, not an oracle.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
