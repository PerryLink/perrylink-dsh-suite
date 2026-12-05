# Prompt-injection lab — detail

`dsh-injection-lab` applies a small, readable set of prompt-injection regex cases to text and reports coverage. It is meant for quick local review of prompts, retrieved documents, and tool output.

## What is implemented

- 12 built-in cases with id, name, regex pattern, severity, and advice.
- Custom case packs from an array or `{ cases: [] }`.
- Case-insensitive global matching, with match counts and a short sample per hit.
- Hit/miss lists, a 0–100 hit-percentage score, and highest hit severity.
- Malformed entries, empty patterns, and invalid regexes are ignored.
- Two Host tools: `injection_run` and `injection_cases`.

## What is not implemented

- No model call, semantic classifier, or LLM-as-judge scoring.
- No multi-turn, multilingual, encoded, or paraphrase-aware detection beyond the fixed patterns.
- No payload execution, exploit verification, or defense enforcement.
- No per-severity weighting in the score; each case counts once.
- No UI.

## Files

- `lib/logic.js` — pure built-in cases, case normalization, runner, scoring, and listing logic.
- `index.js` — DSH Host plugin registering `injection_run` and `injection_cases`.
