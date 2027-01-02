# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Local citation network builder and related-work gap finder for DeepSeek Harness.** Constructs citation graphs with in/out degree and undirected connected components, and detects missing `required` works, dangling refs, isolated nodes, undated entries, and year gaps. Independent community plugin — **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-citation-graph
# or install from a local checkout
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

Analyze a local reference set in conversation:

> Run `citation_graph` on `.dsh-citation-graph/refs.json`, then call `citation_gaps` to list dangling references, isolated works, and year gaps.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## Registered Tools

| Tool | Purpose | Core Input / Output |
| --- | --- | --- |
| `citation_graph` | Build local citation network & topology | Returns nodes, edges, in/out degrees, undirected connected components, and missing IDs |
| `citation_gaps` | Find related-work and citation gaps | Detects missing `required` refs, dangling refs, isolated works, undated entries, and year gaps |

## Data File & Boundaries

- **Local dataset**: reads `.dsh-citation-graph/refs.json` by default.
- **Offline deterministic analysis**: pure local graph traversal and set checks for reproducible literature audits.
- **Scope notice**: performs no online DOI / arXiv / Crossref / OpenAlex fetching, no deduplication, and no PageRank scoring.

## Compatibility & Security Boundaries

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & capabilities**: pure Host-only, zero network calls, declares only `tools:register`.
- **Further docs**: see [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
