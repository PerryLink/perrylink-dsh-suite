# dsh-sandbox-attest

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Sandbox configuration attestation with canonical JSON and sha256 digests, plus field-level drift detection between two snapshots. It records what the caller says the sandbox looked like; it does not inspect or enforce a live sandbox.

## Tools

- `sandbox_attest` — build an attestation from `config` (inline) or `configPath`, return the normalized `attestation`, canonical JSON, sha256 `hash`, and validation warnings. With `outPath`, also write `{ attestation, canonical, hash }` as JSON.
- `sandbox_drift` — compare `baseline`/`baselinePath` with `current`/`currentPath`, and return the changed top-level fields (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), before/after values, and validity of each side.

Both tools accept either a raw attestation or the envelope written by `sandbox_attest`.

## Attestation shape

```json
{
  "sandboxMode": "workspace-write",
  "network": { "mode": "proxy", "allow": ["https://api.example.com"], "deny": [] },
  "filesystem": { "mode": "workspace", "read": ["/workspace"], "write": ["/workspace"] },
  "allowedTools": ["read_file", "shell"],
  "deniedTools": ["network_fetch"],
  "envHash": "64 lowercase hex characters"
}
```

`network` and `filesystem` also accept short forms (`"proxy"`, `["https://api.example.com"]`) and are normalized to `mode` plus sorted string lists. `allowedTools` and `deniedTools` are deduplicated and sorted. Arrays are order-insensitive for hashing.

`envHash` is `sha256(canonical JSON of config.env)`. The raw `env` object is never included in the attestation or its canonical JSON. If the caller supplies `envHash` explicitly, it is preserved (and validated).

## State files

No state path is hardcoded. `outPath` is caller-chosen; a typical layout is:

```text
.dsh-sandbox-attest/attestation.json
```

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-sandbox-attest
```

## Limitation

This plugin is **advisory bookkeeping, not sandbox enforcement**. It does not start, inspect, or modify a sandbox, and it does not read the real process environment: whatever is passed as `config.env` is what gets hashed. Drift compares normalized snapshots at the six top-level fields; it does not diff nested values key by key and has no signature, PKI, or tamper-proof storage. A caller who supplies a false snapshot gets a valid-looking attestation.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
