# Vulnerability scanner — detail

`dsh-vuln-scan` matches a declared dependency list against a local advisory database and returns deterministic findings plus severity summaries. It is designed for offline, auditable checks in an agent workflow.

## What is implemented

- Advisory database normalization (`{advisories: [...]}` or a bare array).
- Dependency normalization for `{name,version}` arrays, `name@version` strings, package.json dependency maps, and plain name-to-version maps.
- Exact, `*`, `<=`, `>=`, `<`, `>` and `=` affected-version matching with numeric dotted-version comparison.
- Case-insensitive package matching and scoped package names.
- Findings sorted by severity, severity counts, highest severity, and top vulnerable packages.
- Two Host tools: `vuln_scan` and `vuln_db`.

## What is not implemented

- No transitive dependency resolution, lockfile parsing, or npm range syntax (`~`, `^`, `||`).
- No network sync with OSV, npm, GitHub Advisory, or any other feed.
- No automatic upgrade, fix, or suppression workflow.
- No checksum/signature verification of the advisory database.
- No UI.

## Files

- `lib/logic.js` — pure normalization, matching, scanning, and summary logic.
- `index.js` — DSH Host plugin registering `vuln_scan` and `vuln_db` with `defineTool`.
- `.dsh-vuln/advisories.json` — default read-only advisory database path.
