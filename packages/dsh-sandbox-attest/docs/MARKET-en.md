# dsh-sandbox-attest Market Overview (English)

## Positioning

A sandbox configuration attestation and drift-detection plugin for DSH that turns declared sandbox policies into canonical SHA-256 digests without storing raw environment variables.

## Problem & Value

- **Noisy config diffs**: Shorthand vs expanded shapes and unsorted arrays break naive hash comparisons.
- **Sensitive env exposure**: Saving raw `env` maps in audit snapshots risks leaking secrets.
- **How this plugin helps**: `sandbox_attest` normalizes `network`, `filesystem`, `allowedTools`, and `deniedTools`, hashes `config.env` into `envHash` (never storing raw `env`), and emits canonical JSON plus a SHA-256 `hash`; `sandbox_drift` compares baseline and current snapshots across six top-level fields.

## Key Scenarios

1. **Pre-release sandbox baseline**: Freeze a normalized attestation at `.dsh-sandbox-attest/attestation.json`.
2. **Configuration drift review**: Compare baseline vs current snapshots across `sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, and `envHash`.
3. **Redacted environment checks**: Verify environment parity via `envHash` without persisting secret values.

## Explicit Boundaries

- Advisory bookkeeping only—does not start, inspect, or enforce a live sandbox or read the real process environment.
- Compares six top-level fields only (no nested key-by-key diff) with no signatures, PKI, or tamper-proof storage.
