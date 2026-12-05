# Data reproducibility — detail

`dsh-data-repro` makes the inputs of an analysis checkable. It writes a small JSON manifest with relative paths and SHA-256 hashes, and verifies that the files on disk still match.

## Implemented

- `buildManifest(files, { hash, env, commands })` — pure normalization, de-duplication, sorting, and hash injection.
- `checkManifest(manifest, { files, hash })` or `checkManifest(manifest, files, { hash })` — missing, changed, and extra paths; presence-only checks when a hash is absent.
- `normalizeManifest` and `toMarkdown` for stored manifests and review reports.
- Directory walk with `.git` / `node_modules` / `.dsh-*` exclusions and a file cap.
- Explicit file lists, optional Markdown output, and environment capture (Node, platform, arch, plus caller values).

## Not implemented

- No process execution, container capture, seed capture, or database snapshots.
- No binary-aware diff or content preview.
- No Git-aware file selection.
- No signature on the manifest itself.
- No UI.

## Files

- `lib/logic.js` — pure manifest logic, covered by tests.
- `index.js` — DSH Host plugin registration and filesystem adapter.
- `test/logic.test.js` — node:test coverage.
- `.dsh-repro/manifest.json` — default state path.
