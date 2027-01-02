# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Local JSONL lab notebook logging, querying, and Markdown export plugin for DSH (version `0.1.2`).

> Independent third-party plugin maintained by `perrylink`. Not affiliated with or endorsed by the core DSH project or any official ELN platform.

## What It Does

`dsh-lab-notebook` appends structured experiment entries to `.dsh-lab/notebook.jsonl` and registers three tools:

- `lab_add`: Appends one entry `{ id, ts, title, body, tags, attachments }`, normalizing tags and attachments, suffixing duplicate IDs, and defaulting `ts` to the current timestamp.
- `lab_query`: Filters entries by exact tag, free text, and inclusive ISO date range, returning the newest matches in chronological order.
- `lab_export`: Writes the entire notebook as chronological Markdown (default `.dsh-lab/notebook.md`) and returns the content.

## Installation & Requirements

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

Or install locally from the monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Capabilities: `tools:register`, `fs:read`, `fs:write`

## Quick Start

1. Record an experiment entry with `lab_add` (title, body, tags, and attachment path references).
2. Search past entries with `lab_query` using exact tags, keywords, or an ISO date range.
3. Export a chronological Markdown notebook via `lab_export`.

## Boundaries & Limitations

- Plain local JSONL file (`.dsh-lab/notebook.jsonl`) with no file locking; concurrent hosts can interleave writes.
- No cryptographic signatures, encryption, access control, or attachment copying (stores path references only).
- Performs whole-file scans on query; suited for lightweight local lab notes.

## Documentation & License

- [Detailed Reference](docs/DETAIL.md) · [Market Overview (EN)](docs/MARKET-en.md) · [Market Overview (ZH)](docs/MARKET-zh.md) · [Screenshot Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 ([LICENSE](LICENSE))
