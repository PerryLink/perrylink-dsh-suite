# dsh-hybrid-retrieval Screenshot Storyboard

1. **Shot 1 — Index Build (`retrieval_index`)**: Show `retrieval_index` ingesting `.dsh-hybrid-retrieval/docs.json` (mixed English & CJK docs) and outputting doc count, term count, average length, and skipped/duplicate stats.
2. **Shot 2 — Ranked Query (`retrieval_query`)**: Show a CJK + tag-filtered query (`tagMode: "all"`) returning ranked hits with `score`, `snippet`, and `matchedTerms`.
3. **Shot 3 — Score Explanation (`explain: true`)**: Highlight per-term scoring breakdown showing 2× title boost and BM25-ish weights.
