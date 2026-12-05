# Plugin certification — detail

`dsh-certify` turns a plugin directory into a reproducible packaging score. It is intentionally static: no install, no code execution, no network.

## Implemented

- Seven weighted checks totaling 100 points.
- Package manifest validation: npm name, semver version, `dsh.manifestVersion: 1`.
- Advisory warnings for missing description, license field, `engines.node`, `dsh.bundle.patch`, and the `cordis.patch.yml` `files` entry.
- Presence detection for README, LICENSE, tests, icon, locale JSON, and `cordis.patch.yml`.
- Grade boundaries A/B/C/D/F.
- Findings with `error` and `warn` severities.

## Not implemented

- No execution of tests, `node --check`, or installation.
- No dependency, supply-chain, permission, or secret scanning.
- No parsing of the patch content, locale content, or README text.
- No custom icon/patch paths from `package.json` (only standard file names are detected).
- No score history, baseline comparison, or UI.

## Files

- `lib/logic.js` — pure `certify` and `gradeFor`; covered by tests.
- `index.js` — Host plugin with `certify_plugin`, filesystem detection, and `defineTool`.
- `test/logic.test.js` — `node:test` cases for scoring, deductions, manifest validation, grades, malformed input, string input, and warnings.
