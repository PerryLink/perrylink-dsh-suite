# dsh-certify

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

A static, local scorecard for plugin packaging. It inspects one plugin directory and returns a 0-100 score, a letter grade, per-check detail, and findings.

## What it does

Checks seven weighted items:

| Check | Weight |
|---|---:|
| `package.json` (valid name, semver, `dsh.manifestVersion: 1`) | 25 |
| `README` | 15 |
| `LICENSE` | 10 |
| tests (`test/`, `tests/`, `spec/`, or `*.test.js` / `*.spec.js`) | 15 |
| icon (`icon.svg` and common raster spellings) | 10 |
| locale resources (`locale/*.json` or `locales/*.json`) | 10 |
| `cordis.patch.yml` | 15 |

Grades: A ≥ 90, B ≥ 80, C ≥ 70, D ≥ 60, F below 60.

Package-metadata problems (invalid name/version, missing DSH manifest) are errors and fail the check. Missing description, license field, `engines.node`, `dsh.bundle.patch`, or `files` entry are warnings and do not deduct points.

## Tools

- `certify_plugin` — takes `pluginDir`, detects the seven inputs, and returns the scorecard plus the detected file flags.

## State files

This plugin writes no state. It only reads the target plugin directory.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-certify
```

## Limitation

This is a packaging scorecard, not a security audit: it checks file presence and manifest shape, not code quality, dependency vulnerabilities, tests passing, license compatibility, icon rendering, or runtime behavior. Scores are heuristic and local-only; symlinked directories are not traversed, and non-standard file names (for example a custom icon path declared only in `package.json`) are not detected. A 100 score does not mean a plugin is safe or correct.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
