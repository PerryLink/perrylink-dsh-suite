# dsh-sanctions

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Local, offline name screening against a sanctions-style JSON list. It normalizes names (Unicode, case, spacing, punctuation, diacritics, CJK spacing), compares token sets, and returns every potential match with a score, match type, and the matched alias. Each hit is a prompt for human review, not an automated decision.

## Tools

- `sanctions_screen` — takes `names` or `namesPath`, plus an optional `listPath` and `threshold`; returns `hits`, `unmatched`, and a `summary` with band counts.
- `sanctions_list` — summarizes a list file: total entries, aliases, lists, countries, malformed entries, and a bounded entry sample.

## List format

The default path is `.dsh-sanctions/list.json` in the workspace:

```json
{
  "entries": [
    {
      "id": "SDN-0001",
      "name": "John Smith",
      "aliases": ["Smith, John", "J. Smith"],
      "country": "US",
      "list": "example-list"
    }
  ]
}
```

`aliases` may be an array or a `;`-separated string. `id`, `country`, and `list` are optional; `list` defaults to `local`. Entries without a name are skipped and counted as malformed. The plugin does not download or update lists — you supply the file.

## Scoring

| Score | Match |
|---|---|
| 100 | Exact normalized string |
| 95 | Same tokens (reordered) or same tokens after `corp`/`ltd`/`inc`-style normalization |
| 70–88 | One name is a token subset of the other |
| 62 | One-token subset (low confidence) |
| 70–90 | At least two shared tokens with Jaccard ≥ 0.5 |

The default threshold is 60; raise it to reduce noise, lower it for a broader first pass.

## State files

This plugin writes no state and makes no network calls. It reads only `listPath` and `namesPath`.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-sanctions
```

## Limitation

This is **lexical screening, not sanctions compliance**. It does not transliterate between scripts (for example Cyrillic/Arabic to Latin), resolve spelling variants beyond token and corporate-suffix normalization, use dates of birth, addresses, identifiers, ownership, or vessel/aircraft data, or check official lists over the network. Common names will produce false positives; unusual transliterations will produce false negatives. The list you supply may be incomplete or stale, and a no-hit result does not clear a person or entity. Use an authoritative list provider and a qualified compliance reviewer for real screening, and follow your legal obligations on adverse-action notices and record retention.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
