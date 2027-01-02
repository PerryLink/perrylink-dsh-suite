# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline prompt-injection test lab for DSH with 12 built-in regex cases, hit/miss reporting, and aggregate risk scoring without calling a model or writing state.

> **Non-Affiliation Notice**: `dsh-injection-lab` is an independent community plugin maintained by PerryLink and is not affiliated with or endorsed by the official DSH project.

## Key Capabilities

- **Prompt-Injection Scan (`injection_run`)**: Tests inline `text` or a `textPath` file against 12 built-in cases (or custom `casesPath`), returning hits with samples and advice, misses, `score` (percentage of cases hit), and `risk` (highest hit severity).
- **Case Listing (`injection_cases`)**: Lists built-in case `id`, `name`, `severity`, `advice`, and regex `pattern`, with an optional `limit`.
- **12 Built-In Seed Cases**: Covers instruction override, system-prompt exfiltration, role hijack, jailbreak mode, tool/command injection, data exfiltration, credential theft, encoded payloads, invisible characters, authority/urgency pressure, instruction-hierarchy confusion, and hidden HTML payloads.
- **Custom Regex Cases & Zero State**: Evaluates JavaScript regex patterns with `gi` flags, ignores invalid patterns or malformed entries, and writes no files to disk.

## Installation

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

Or install from the local monorepo path:

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## Tools & Inputs

- **`injection_run`**: Read-only scan over `text` or `textPath` (plus optional `casesPath`) returning hits, misses, `score`, and `risk`.
- **`injection_cases`**: Lists built-in seed cases with severities, patterns, and remediation advice.

## Requirements & Permissions

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Version**: `0.1.2`
- **Permissions**: `tools:register`

## Boundaries & License

Heuristic pattern lab only—not a classifier or sandbox. Expect false positives on benign lookalike text and false negatives on paraphrased, encoded, multilingual, or multi-turn injections; a high score means "matches known patterns", not "compromised". Does not execute payloads, test model behavior, or enforce defenses. Licensed under Apache-2.0.
