# dsh-certify Market Detail (English)

## What It Solves
Run a deterministic 0–100 static packaging scorecard across 7 weighted checks before publishing or reviewing a DeepSeek Harness plugin bundle.

## Core Tool
- `certify_plugin`: scores `package.json` (25), `README` (15), `LICENSE` (10), tests (15), icon (10), `locale` (10), and `cordis.patch.yml` (15), returning grade A–F and `findings`.

## Security & Scope
Pure Host-only, stateless read-only, executes no code, skips symlink traversal, declares only `tools:register`. Packaging scorecard only—not a security audit.
