# dsh-vuln-scan

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Scans a dependency list against a local advisory database and reports vulnerable packages. Everything runs offline: the plugin never fetches OSV, npm, or any other advisory feed.

## Tools

- `vuln_scan` — scan inline `deps` or a `depsPath` JSON file against `.dsh-vuln/advisories.json` (or `dbPath`). Returns findings, severity counts, the highest severity, and the packages with the most advisories.
- `vuln_db` — list advisories from the database, optionally filtered by exact package name and capped by `limit`.

## Advisory database

```json
{
  "advisories": [
    {
      "id": "ADV-2026-001",
      "package": "lodash",
      "affected": "<=4.17.20",
      "severity": "high",
      "title": "Prototype pollution",
      "url": "https://example.test/advisories/ADV-2026-001"
    }
  ]
}
```

Supported `affected` specs are `*`, an exact version, and the `<=`, `>=`, `<`, `>` and `=` prefixes. Versions are compared numerically segment by segment (`1.10.0` is newer than `1.9.9`). Ranges such as `~`, `^`, `||` and npm range sets are not interpreted.

Dependency input can be an array of `{ "name": "...", "version": "..." }`, an array of `"name@version"` strings, a package.json-shaped object with `dependencies` / `devDependencies` / `optionalDependencies`, or a plain name-to-version map.

## State files

- `.dsh-vuln/advisories.json` — optional read-only advisory database. A missing file is treated as an empty database.

The plugin writes no files.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-vuln-scan
```

## Limitation

This is a local matcher, not a full dependency audit. It does not resolve transitive dependencies, lockfiles, peer dependencies, npm version ranges, or package aliases, and it does not verify advisory accuracy. A missing database produces zero findings rather than an error, so wire the database path explicitly in CI. It is not a substitute for `npm audit`, OSV-Scanner, or a maintained advisory feed.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
