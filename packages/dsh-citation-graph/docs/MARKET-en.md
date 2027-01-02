# dsh-citation-graph Market Detail (English)

## What It Solves
Build an offline citation network from your local bibliography and spot missing required works, dangling references, isolated papers, undated entries, and year gaps before submitting a manuscript.

## Core Tools
- `citation_graph`: returns nodes, edges, in/out degrees, undirected connected components, and missing IDs.
- `citation_gaps`: flags missing `required` refs, dangling refs, isolated nodes, undated items, and year gaps.

## Security & Scope
Pure Host-only, offline, reading `.dsh-citation-graph/refs.json` and declaring only `tools:register`. No DOI / arXiv / Crossref / OpenAlex fetching, deduplication, or PageRank.
