# Citation graph — detail

`dsh-citation-graph` turns a list of works and their reference ids into a directed citation network and reports common related-work gaps.

## What is implemented

- Reference normalization: id, title, bounded year, unique reference ids.
- Directed edges from a citing work to each cited id.
- Known and external (dangling) edges, self-reference detection.
- In/out degree maps and undirected connected components.
- Gap checks: required works that are absent, dangling references, isolated works, undated works, and consecutive-year gaps.
- Defensive handling of malformed refs, duplicate ids, and missing arrays.

## What is not implemented

- No DOI, arXiv, Crossref, OpenAlex, or other external lookups.
- No title/author deduplication, ranking, or citation-count weighting.
- No visualization, graph layout, GraphML, or interactive UI.
- Components are undirected connectivity, not strongly connected components.

## Files

- `lib/logic.js` — pure graph and gap logic, covered by tests.
- `index.js` — Host plugin registering `citation_graph` and `citation_gaps`.
- `.dsh-citation-graph/refs.json` — default reference source.
