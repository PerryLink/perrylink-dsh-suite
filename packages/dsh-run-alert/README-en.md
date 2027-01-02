# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only, point-in-time run metric alert evaluation and rule validation for DSH. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.2`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`
- **License**: Apache-2.0

## Why This Plugin

After a batch run or CI check, teams need a clean, deterministic check against failure-rate, cost, duration, or token thresholds—without spinning up a monitoring stack. `dsh-run-alert` reads rules from `.dsh-alert/rules.json`, evaluates supplied `metrics` at a single point in time using trailing-window averages, and reports triggered, untriggered (with reasons), and invalid rules separately.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `alert_check` | Evaluates rules against a run metrics snapshot | Accepts `metrics` (scalars, arrays, `{ values }`, or `{ samples }`) and optional rule path; returns `triggered`, `untriggered` with reasons, skipped `invalid` rules (non-fatal), and `summary` |
| `alert_rules` | Lists or validates the rule set | Accepts `action: "list"` or `"validate"`; returns parsed rules or validation findings |

Supported rule fields: `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), finite `threshold`, and positive integer `window` (default `1`, averaging the last `window` numeric samples; scalars always have `samples: 1`). Invalid rules are skipped with a reason rather than aborting evaluation.

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-run-alert
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## Quick Start & Configuration

1. **Validate rules**: Create `.dsh-alert/rules.json` and call `alert_rules` with `action: "validate"` or `"list"`.
2. **Evaluate metrics**: Call `alert_check` with your run `metrics` snapshot to inspect `triggered`, `untriggered`, `invalid`, and `summary`.

Reads `.dsh-alert/rules.json` read-only (raising an error naming the resolved path if missing or invalid) and writes nothing to disk.

## Boundaries, Safety & Docs

- **Single point-in-time evaluation only**: No history, cooldown, deduplication, hysteresis, or max/percentile rules.
- **No external notifications**: Does not send Slack, email, or webhook alerts; returns structured results for caller workflows.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
