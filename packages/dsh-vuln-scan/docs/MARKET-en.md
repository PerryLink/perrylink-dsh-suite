# dsh-vuln-scan Market Listing (English)

## One-Line Positioning
A fully offline, read-only dependency advisory matcher for DSH that compares explicit dependency lists against a local JSON advisory database and aggregates findings by severity.

## Target Users & Use Cases
- Air-gapped or offline environments checking dependencies against an internally maintained advisory JSON file.
- Agent workflows scanning `package.json`, `name@version` lists, or plain dependency maps without making outbound network requests.
- Security triage pipelines summarizing severity counts, highest severity, and top affected packages with zero disk writes.

## Key Highlights
1. **Clean Two-Tool Workflow**: `vuln_db` inspects local advisory rules; `vuln_scan` matches explicit dependencies and outputs severity rollups.
2. **Flexible Dependency Formats**: Supports `[{ name, version }]`, `["name@version"]`, `package.json` dependency objects, and plain name-to-version maps.
3. **Clear Offline Scope**: Never fetches OSV/npm feeds or resolves transitive/lockfile/npm-range syntax; clearly positioned as a local matcher rather than a replacement for `npm audit`.

## Listing Metadata Check
- Package: `dsh-vuln-scan` (`0.1.3`, Apache-2.0)
- Permissions: `tools:register`
- Compatibility: DSH `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
