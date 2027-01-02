# dsh-llm-jury Screenshot Storyboard

1. **Frame 1 — Collect Model Votes (`vote_collect`)**
   - Show recording votes from three models with differing `confidence` and `weight` values into `.dsh-vote/votes.json`.
2. **Frame 2 — Weighted Tally & Consensus (`vote_tally`)**
   - Show case/whitespace-insensitive clustering, effective-weight (`weight × confidence`) winner share, `strong` consensus label, and dissenting vote details.
