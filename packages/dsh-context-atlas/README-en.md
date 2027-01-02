# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Context composition map plugin for DeepSeek Harness.** Analyzes a single conversation transcript for token distribution by role and Markdown section, repeated paragraphs, and recorded compaction events, returning a read-only report plus trimming suggestions without editing the transcript. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-context-atlas
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Trigger an analysis in conversation, for example:

> Use `context_atlas` on `./data/transcript.json` (`top: 10`) to report tokens by role and section, duplicates, compaction events, and trimming suggestions.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `context_atlas` | Map token usage, duplicates, and compaction events | Inputs inline `transcript` or `transcriptPath` plus optional `top` (default `10`); returns `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (top 5), `compactionEvents`, and at least 3 `recommendations` |

## Rules & Boundaries

- **Flexible input**: `messages[].content` accepts strings, numbers, or block arrays (`[{ "type": "text", "text": "..." }]`); matches `events` whose type contains `compact`, `summar`, `truncat`, `prune`, `compress`, or `condens`.
- **Heuristic limits**: Token counts use the `chars / 4` heuristic (not a model tokenizer) and can be materially off for CJK text, code, or long identifiers. Sections are detected from Markdown headings only (falling back to role buckets), and duplicates compare whitespace-normalized exact repeats ≥40 chars (not paraphrases).
- **Read-only**: Produces diagnostics and recommendations only; never compacts or rewrites transcripts.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
