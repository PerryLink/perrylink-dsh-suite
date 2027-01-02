# dsh-check-engine Market Detail (English)

## What It Solves
Run deterministic offline checks against text documents or JSON payloads using declarative rule packs (`tender`, `ehs`, or custom `*.json`), with optional SARIF 2.1.0 output.

## Core Tools
- `check_run`: evaluates `required`, `forbidden`, `extract`, and JSON field rules (`min`, `max`, `equals`, `pattern`).
- `check_packs`: lists built-in and local rule packs.

## Security & Scope
Pure Host-only, stateless read-only, zero network calls, declaring only `tools:register`. Prompts for human review only.
