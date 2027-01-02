# dsh-plugin-sbom Market Overview (English)

## Positioning

A deterministic, file-level SBOM generator and verifier for DSH plugin directories, producing reproducible `rootHash` manifests and clean integrity diffs.

## Problem & Value

- **No verifiable directory baseline**: Version numbers alone do not prove that scripts, schemas, or assets inside a plugin directory are intact after transfer.
- **Noisy manifests**: Timestamped bills of materials change on every run and break reproducible hash comparisons.
- **How this plugin helps**: `sbom_generate` hashes regular files in `pluginDir` (excluding `node_modules`, `.git`, `.hg`, `.svn`, and symlinks) into a timestamp-free `DSH-Plugin-SBOM` (`specVersion: "1.0"`) with a deterministic `rootHash`, while `sbom_verify` reports `missing`, `changed`, `extra`, and `verified`—ignoring the SBOM file itself when stored inside `pluginDir`.

## Key Scenarios

1. **Pre-release fingerprinting**: Freeze a deterministic file manifest before submitting or archiving a DSH plugin.
2. **Deployment verification**: Run `sbom_verify` on the target directory to confirm `verified: true` with zero unexpected drift.
3. **Offline audit checks**: Inspect normalized file inventories and explicit `NOASSERTION` license placeholders without network access.

## Explicit Boundaries

- Unsigned, file-level integrity only—does not sign manifests, hash `node_modules` dependency trees, or run vulnerability/CVE scans.
- Operates strictly on caller-supplied paths (`pluginDir`, `outPath`, `sbomPath`).
