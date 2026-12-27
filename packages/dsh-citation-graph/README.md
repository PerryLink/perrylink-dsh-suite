# dsh-citation-graph

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Build a local citation network from a reference list and find related-work gaps: missing must-cite works, dangling references, isolated nodes, and empty publication years.

## Tools

- `citation_graph` — read `refs`/`refsPath` and return nodes, edges, in/out degree maps, connected components, and missing ids.
- `citation_gaps` — same input plus `required` ids; return missing required works, dangling references, isolated works, undated works, and year gaps.

## Reference format

```json
[
  { "id": "vaswani-2017", "title": "Attention Is All You Need", "year": 2017, "references": [] },
  { "id": "devlin-2019", "title": "BERT", "year": 2019, "references": ["vaswani-2017"] },
  { "id": "brown-2020", "title": "Language Models are Few-Shot Learners", "year": 2020, "references": ["vaswani-2017", "devlin-2019"] }
]
```

The default file is `.dsh-citation-graph/refs.json`; it can be a bare array or `{ "refs": [...] }`.

## State files

- `.dsh-citation-graph/refs.json` — default reference source for both tools.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-citation-graph
```

## Limitation

This release is a local graph builder, not a bibliography service. It does not fetch metadata from DOI, arXiv, Crossref, or OpenAlex; it does not deduplicate by title or author; it does not detect citation intents or compute PageRank. Ids must already be consistent across the list. Components reflect undirected connectivity only.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
