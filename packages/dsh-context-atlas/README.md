# dsh-context-atlas

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A context map for one transcript. It answers: how many tokens are here, which role and which section spend them, what is duplicated, and where a compaction already happened. The output is a report plus recommendations; the plugin does not edit the transcript.

## Input

```json
{
  "messages": [
    { "role": "system", "content": "# Rules\nBe brief." },
    { "role": "user", "content": "..." }
  ],
  "events": [
    { "type": "compaction", "content": "Earlier turns were summarized." }
  ]
}
```

`content` may be a string, a number, or an array of blocks such as `[{ "type": "text", "text": "..." }]`.

## Tool

`context_atlas` accepts an inline `transcript` object or a `transcriptPath`, plus `top` (number of sections, default 10).

It returns:

- `totalChars` and `totalTokens` (`chars / 4`, rounded up).
- `byRole` — chars, tokens, and message count per role.
- `bySection` — top markdown heading sections, with preamble and role fallbacks.
- `duplicates` — repeated paragraphs (top 5), with chars and occurrence count.
- `compactionEvents` — events whose type contains `compact`, `summar`, `truncat`, `prune`, `compress`, or `condens`.
- `recommendations` — at least three trimming or compaction suggestions.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-context-atlas
```

## Limitation

Token counts are the `chars / 4` heuristic, not a model tokenizer, so they are estimates and can be materially wrong for CJK text, code, or long identifiers. Sections are detected from Markdown headings only; prose without headings falls back to role buckets. Duplicate detection compares whitespace-normalized paragraphs of at least 40 characters, so it finds exact repeats but not paraphrases or near-duplicates. Compaction events are only counted when the transcript records them; the plugin does not compact or rewrite anything.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
