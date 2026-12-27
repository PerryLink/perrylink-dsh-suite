# dsh-profile-migrate

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Export a profile's plugin set into a portable JSON document, validate it, and diff it against another profile before importing anything. It does not read or write DSH's own profile store; the caller supplies both JSON documents.

## Export format

```json
{
  "version": 1,
  "plugins": [
    { "name": "dsh-egress", "version": "0.1.0", "enabled": true, "config": {} }
  ],
  "settings": {}
}
```

## Tools

- `profile_export` — normalize `input` or `inputPath` into the export shape, validate it, and optionally write `outPath`.
- `profile_import` — diff `exported`/`exportPath` against `current`/`currentPath`; returns `added`, `removed`, `changed`, `conflict`, and `unchanged`. With `dryRun: false` and `currentPath`, writes the merged profile.
- `profile_check` — validate a profile and return structured `{ path, message }` errors.

`changed` covers same-name, same-version plugins whose `enabled` or `config` differs. `conflict` covers same-name plugins with two known, different versions; an import keeps the current version for those until a human resolves them.

## State files

- Default input/output paths are the ones given by the caller; nothing is hardcoded.
- `profile_import` writes only to the explicit `currentPath`, and only when `dryRun` is `false`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-profile-migrate
```

## Limitation

This plugin plans and applies a JSON-level profile diff. It does not know the live profile schema of a particular DSH release, does not download plugins, does not resolve settings conflicts, and does not roll back a write. Always run the import first as a dry run and keep a copy of the current profile.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
