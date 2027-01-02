# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Local multi-model vote collection, confidence-weighted tallying, and dissent reporting plugin for DSH (version `0.1.1`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any model provider.

## What It Does

`dsh-llm-jury` persists votes to `.dsh-vote/votes.json` using atomic file replacement (overridable via `path`) and registers two tools:

- `vote_collect`: Appends `{ model, answer, confidence, weight? }` to a question; rejects blank questions or answers, defaults `confidence` (`0..1`) to `0.5`, and defaults non-negative `weight` to `1`.
- `vote_tally` (read-only): Clusters equivalent answers case- and whitespace-insensitively, reports the winner, effective-weight (`weight × confidence`) share, `agreement`, `disagreement = 1 - agreement`, dissent entries, and consensus label (`unanimous` for 1 group, `strong` ≥75%, `lean` ≥50%, `split` <50%, `none` for no answers).

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Call `vote_collect` for each model response with its answer, confidence, and optional weight.
2. Call `vote_tally` to inspect the weighted winner, consensus label, agreement score, and dissent.

## Boundaries & Limitations

- Performs arithmetic on self-reported inputs only; not a ground-truth signal or oracle.
- Does not fact-check answers, detect double voting, or authenticate model identities.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
