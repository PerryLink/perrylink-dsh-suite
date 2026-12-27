# dsh-plugin-sbom

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Generate a deterministic, file-level SBOM for a plugin directory and verify a directory against a saved SBOM. Each component is one file with the plugin's name, version, license, sha256 hash, and size; metadata adds a root hash and the declared dependency list.

## Tools

- `sbom_generate` — hash every regular file in `pluginDir` (except `node_modules`, `.git`, `.hg`, `.svn`, and symlinks), return the SBOM, and optionally write it to `outPath`.
- `sbom_verify` — compare `pluginDir` against an inline `sbom` or `sbomPath` and return `missing` file names, `changed` `{ name, expected, actual }` hashes, `extra` file names, and a `verified` flag. When `sbomPath` points inside `pluginDir`, that SBOM file itself is ignored.

## SBOM shape

```json
{
  "bomFormat": "DSH-Plugin-SBOM",
  "specVersion": "1.0",
  "metadata": {
    "name": "dsh-demo",
    "version": "1.2.3",
    "license": "Apache-2.0",
    "description": "Demo plugin",
    "componentCount": 2,
    "rootHash": "sha256 over sorted name/hash pairs",
    "dependencies": [{ "name": "zod", "version": "^3.23.0", "scope": "dependencies" }]
  },
  "components": [
    {
      "name": "index.js",
      "version": "1.2.3",
      "license": "Apache-2.0",
      "hash": "file sha256",
      "size": 1234
    }
  ]
}
```

Output is deterministic: files are sorted, duplicate paths keep the last entry, and no timestamp is embedded. `metadata.dependencies` is metadata only; dependency contents are not resolved or hashed. A missing `license` becomes `NOASSERTION`; license objects and legacy `licenses` arrays are normalized.

## State files

No state path is hardcoded. `outPath` is caller-chosen; a typical layout is:

```text
.dsh-sbom/<plugin-name>.json
```

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-plugin-sbom
```

## Limitation

The SBOM is **file-level and unsigned**. It hashes whatever files are present under `pluginDir`; it does not follow symlinks, excludes `node_modules` and VCS directories, and does not scan dependency contents, licenses, or vulnerabilities. Declared dependencies appear in metadata without hashes. `sbom_verify` compares component names and sha256 values only (not versions or licenses), so a rewritten SBOM can declare arbitrary hashes; this detects accidental drift, not a determined attacker. There is no signature, PKI, transparency log, or UI.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
