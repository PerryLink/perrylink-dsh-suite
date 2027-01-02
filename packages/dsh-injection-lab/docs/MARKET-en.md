# dsh-injection-lab Market Overview (English)

## Positioning

An offline prompt-injection regex test lab for DSH: scan prompts, documents, retrieved chunks, or tool outputs against 12 built-in cases (or custom JSON cases) with zero model calls and zero disk writes.

## Key Highlights

- **12 Seed Injection Cases**: Covers instruction override, system-prompt exfiltration, role hijack, jailbreak mode, tool/command injection, data exfiltration, credential theft, encoded payloads, invisible characters, authority/urgency pressure, instruction-hierarchy confusion, and hidden HTML.
- **Custom Regex Extensions**: Supply `casesPath` with JavaScript regexes (`gi` flags); malformed entries and invalid patterns are safely skipped.
- **Offline & Stateless**: Reads `text` or `textPath` without invoking LLMs or writing local state.

## Scope & Boundaries

- Ideal for quick offline screening of prompts, RAG context, and untrusted tool outputs.
- Heuristic pattern matcher only—subject to false positives and false negatives; does not execute payloads or enforce runtime defenses.
