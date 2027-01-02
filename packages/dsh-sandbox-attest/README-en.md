# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Sandbox configuration attestation with canonical JSON, SHA-256 digests, environment hashing, and top-level drift detection. Third-party PerryLink community plugin; not affiliated with the official DSH project.

- **Version**: `0.1.3`
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capabilities**: `tools:register`, `fs:read`, `fs:write`
- **License**: Apache-2.0

## Why This Plugin

When auditing or deploying agent sandboxes across environments, teams need a deterministic snapshot of declared sandbox policies and a safe way to detect drift without storing raw environment variables. `dsh-sandbox-attest` normalizes sandbox configs, computes canonical SHA-256 digests, and compares snapshots across six top-level fields.

## Capabilities & Tools

| Tool | Purpose | Key Inputs & Outputs |
| --- | --- | --- |
| `sandbox_attest` | Builds a normalized attestation and SHA-256 digest | Accepts inline `config` or `configPath` plus optional `outPath`; returns normalized `attestation`, canonical JSON, SHA-256 `hash`, and validation warnings; writes `{ attestation, canonical, hash }` when `outPath` is given |
| `sandbox_drift` | Compares baseline and current sandbox snapshots | Accepts `baseline`/`baselinePath` and `current`/`currentPath` (raw attestation or envelope); returns changed top-level fields (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), before/after values, and validity of each side |

Normalization: `network` and `filesystem` accept short forms and normalize to `mode` plus sorted lists; `allowedTools` and `deniedTools` are deduplicated and sorted (order-insensitive hashing); `envHash` is `sha256(canonical JSON of config.env)` so raw `env` is never stored (an explicit `envHash` is preserved and validated).

## Installation & Setup

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

Or install from the local monorepo directory:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## Quick Start & Configuration

1. **Create a baseline attestation**: Call `sandbox_attest` with `config` (or `configPath`) and an optional `outPath` (for example `.dsh-sandbox-attest/attestation.json`).
2. **Detect configuration drift**: Call `sandbox_drift` with baseline and current snapshots to review changed top-level fields.

No state path is hardcoded; files are written only when `outPath` is supplied.

## Boundaries, Safety & Docs

- **Advisory bookkeeping, not enforcement**: Does not start, inspect, or modify a live sandbox, and does not read the real process environment (only hashes caller-supplied `config.env`); a false snapshot still yields a valid-looking attestation.
- **Comparison and trust limits**: Compares only the six top-level fields (no nested key-by-key diff) and includes no digital signatures, PKI, or tamper-proof storage.
- **More documentation**: See [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md), and [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
