# Sandbox attestation — detail

`dsh-sandbox-attest` freezes a description of a sandbox configuration into a deterministic, hashable attestation and tells a caller which fields changed between two snapshots.

## What is implemented

- `attest(config)` normalizes the six-field attestation, emits canonical JSON, and returns `sha256(canonical)`.
- Canonicalization sorts object keys and array items; `allowedTools`, `deniedTools`, `network.allow`, `network.deny`, `filesystem.read`, and `filesystem.write` are deduplicated string sets.
- `hashEnv(env)` hashes a caller-supplied environment object; only the digest enters the attestation.
- `validateAttestation(value)` checks field types, the sha256 shape, unknown fields, and allowed/denied tool overlap (warning).
- `drift(baseline, current)` compares the six top-level fields and returns `changed`, `count`, `drifted`, `details`, and validity/errors for both sides.
- Both raw attestations and `{ attestation, canonical, hash }` envelopes are accepted.

## What is not implemented

- No live sandbox inspection, process-environment reading, or policy enforcement.
- No signature, certificate, or tamper-evident storage; the hash proves stability, not authorship.
- No nested field-by-field drift: a changed `network` object is reported as the `network` field with full before/after values.
- No UI and no automatic scheduled drift checks.

## Files

- `lib/logic.js` — pure normalization, canonical JSON, hashing, validation, and drift.
- `index.js` — `sandbox_attest` and `sandbox_drift` Host tools using `defineTool`.
- `test/logic.test.js` — deterministic unit tests for the pure logic.
