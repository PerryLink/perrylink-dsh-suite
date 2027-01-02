# Screenshot Storyboard — dsh-citation-graph

## Shot 1: Citation Graph Topology
- Run `citation_graph` on `.dsh-citation-graph/refs.json` and display node degrees and connected components.

## Shot 2: Gap Detection Report
- Call `citation_gaps` with a `required` list to surface missing seminal papers, dangling refs, and a 2019–2023 year gap.

## Shot 3: Clean Re-Check
- Re-run `citation_gaps` after adding missing entries to verify zero dangling references.
