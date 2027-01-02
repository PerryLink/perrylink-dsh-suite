# perrylink-dsh-suite Market Detail (English)

## Overview & Value
`perrylink-dsh-suite` is PerryLink's enterprise Host-only plugin monorepo containing 59 independently published DeepSeek Harness plugins (129 deterministic tools, 598 unit tests) across security governance, compliance auditing, data engineering, research, healthcare, finance, and multi-agent workflows.

## Why Install Individual Subpackages
- Zero build step and zero external runtime dependencies beyond DSH.
- All 59 subpackages are adapted for `0.4.1-alpha.1` PTC default mode with strict `output.schema` and read-only concurrency-safety flags.
- Local-first by default with no unsolicited outbound requests; stateful plugins explicitly declare `fs:read` and `fs:write`.

## Install & Use
Add the PerryLink catalog source in DSH Desktop Market or install any subpackage via CLI:

```bash
dsh plugin --profile <name> add dsh-egress
```

## Scope & Non-Affiliation
Independent community suite maintained by PerryLink (not affiliated with DeepSeek). Compliance, healthcare, audit, and legal plugins provide deterministic pre-review checklists and structured aids only—not licensed professional judgment.
