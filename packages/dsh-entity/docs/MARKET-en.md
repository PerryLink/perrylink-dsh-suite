# dsh-entity Marketplace Details (English)

## What It Solves
Normalizes names, emails, phones, and organizations in small record sets, clusters likely duplicates with exact and weighted token-Jaccard scoring, and merges each cluster into a canonical entity with aliases.

## Core Tools
- `entity_resolve`: Scores record pairs from `.dsh-entity/records.json` or inline input (default `threshold: 0.7`) and returns `clusters` and matched links.
- `entity_merge`: Produces canonical entities, aliases, and unmatched IDs from the clusters and records.

## Security & Boundaries
Host-only, stateless read-only, never edits source records, zero outbound network calls; declares `tools:register` only. Deterministic lexical matching only — review clusters before merging.
