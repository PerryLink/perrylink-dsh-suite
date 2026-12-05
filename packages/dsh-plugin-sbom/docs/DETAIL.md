# Plugin SBOM — detail

`dsh-plugin-sbom` answers two questions about a plugin directory: **what files are in this build, and have any of them changed?** It emits a deterministic JSON SBOM and verifies a directory against a saved one.

## What is implemented

- `generateSbom(packageJson, files)` accepts file entries (`{ path, content | hash, size? }`), a path→content map, or a mixture, and returns one component per hashed file.
- Components carry `name`, inherited plugin `version`, `license`, sha256 `hash`, and `size`.
- Metadata carries plugin identity, `componentCount`, `rootHash`, and the declared dependency list (runtime, dev, peer, optional) without resolution.
- Deterministic output: sorted components, normalized path separators, duplicate paths keep the last entry, no timestamp.
- `verifySbom(sbom, actual)` compares by component name and sha256 and returns `missing`, `changed` (`{ name, expected, actual }`), `extra`, `checked`, `valid`, and an `error` string.
- Actual state can be an array of file entries, a `{ files }` object, or another generated SBOM (`{ components }`).
- `sbom_generate` and `sbom_verify` Host tools walk a plugin directory, skip symlinks, exclude `node_modules` / VCS directories, and exclude the `outPath` / `sbomPath` file itself.

## What is not implemented

- No dependency resolution, lockfile parsing, license scanning, or vulnerability lookup.
- No signature, certificate, or transparency log; hashes are not authenticated.
- No comparison of component versions, licenses, or metadata (only names and hashes).
- No symlink following, no binary diffing beyond sha256, no UI, and no scheduled generation.

## Files

- `lib/logic.js` — pure hashing, SBOM generation, root hash, path normalization, and verification.
- `index.js` — `sbom_generate` and `sbom_verify` Host tools plus a bounded directory walker.
- `test/logic.test.js` — deterministic generation, license normalization, and diff tests.
