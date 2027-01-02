# dsh-context-atlas Marketplace Details (English)

## What It Solves
Breaks down a conversation transcript by role and Markdown heading section, flags repeated paragraphs and recorded compaction events, and suggests concrete trimming actions without altering the transcript.

## Core Tools
- `context_atlas`: Reads an inline `transcript` or `transcriptPath` and returns `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, top-5 `duplicates`, `compactionEvents`, and at least three `recommendations`.

## Security & Boundaries
Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only. Token counts use the `chars / 4` heuristic rather than a model tokenizer.
