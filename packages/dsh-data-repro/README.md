# dsh-data-repro

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Pins the data and code inputs of an analysis to a manifest, then reports drift: missing files, changed hashes, and new files. Use it before publishing a notebook or report so a reviewer can see exactly which inputs produced the result.

## Tools

- `repro_pack` — scan `dir` (or an explicit `files` list) and write `{ files, env, commands }` with SHA-256 per file. Optional Markdown report.
- `repro_check` — compare `manifestPath` or an inline `manifest` against the current directory; returns `missing`, `changed`, `extra`, and a strict `ok`.

## Manifest

```json
{
  "files": [
    { "path": "data/input.csv", "sha256": "…" },
    { "path": "code/analysis.py", "sha256": "…" }
  ],
  "env": { "node": "v24.0.0", "platform": "linux" },
  "commands": ["python analysis.py"]
}
```

Paths are relative to the scanned directory, sorted, and stored with forward slashes. Directory walks skip `.git`, `node_modules`, and `.dsh-*` state directories.

## State files

- `.dsh-repro/manifest.json` — default manifest written by `repro_pack`.

Every path is a tool parameter, so a workspace can keep several manifests.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-data-repro
```

## Limitation

This is an input-integrity tool, not a reproducibility proof. It does not capture OS packages, container images, database snapshots, random seeds, or external service responses, and it does not execute commands. `extra` is strict, so generated outputs must be excluded by choosing a narrower `dir` or an explicit `files` list. Directory walks stop at `maxFiles` (5000 by default) and report `truncated`.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
