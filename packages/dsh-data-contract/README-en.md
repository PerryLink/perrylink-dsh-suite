# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Compact JSON data contract validation and diff plugin for DeepSeek Harness.** Validates JSON objects or arrays of objects against field rules and diffs two contract versions before rollout. Independent community plugin; **not affiliated with DeepSeek**.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-data-contract
# Or install from a local directory
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Trigger validation or diffing in conversation, for example:

> Use `contract_validate` to check `./data/users.json` against `.dsh-data-contract/contract.json`, and `contract_diff` to compare `v1.json` with `v2.json`.

Remove the plugin:

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Registered Tools

| Tool | Purpose | Key Input / Output |
| --- | --- | --- |
| `contract_validate` | Validate JSON objects or arrays against field rules | Inputs `data`/`dataPath` and `contract`/`contractPath` (default `.dsh-data-contract/contract.json`); returns `findings` and a category summary |
| `contract_diff` | Compare two contract versions | Inputs `a`/`aPath` and `b`/`bPath`; returns added, removed, and changed fields |

## Rules & Boundaries

- **Supported constraints**: Supports `integer`, `number`, `string`, `boolean`, `required`, `min`/`max` (numbers/integers), `pattern` (strings), and `enum` (scalars). Required fields that are missing, `null`, or empty strings are reported as `missing`.
- **Default path**: `contract_validate` reads `.dsh-data-contract/contract.json` by default; the plugin writes no state files.
- **Scope notice**: Validates top-level fields only — **does not** support nested contracts, JSON Schema documents, type coercion, uniqueness, cross-field rules, or writing repaired data; unknown fields are ignored.

## Compatibility & Security

- **Host & runtime**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verified on `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture & permissions**: Host-only, stateless read-only, zero outbound network calls; declares `tools:register` only.
- **More docs**: See [`docs/DETAIL.md`](docs/DETAIL.md) and [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Development & License

```bash
pnpm test
```

License: Apache-2.0. See [`LICENSE`](LICENSE).
