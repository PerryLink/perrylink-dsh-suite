# dsh-litigation-timeline

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Extract a litigation chronology from case notes, then inspect it: dates are normalised and sorted, gaps between events are measured, expected procedural stages are checked for coverage, and the result can be exported as Markdown or CSV.

## Tools

- `timeline_extract` — scans `text` or `textPath` and returns dated events in chronological order.
- `timeline_gaps` — takes a `timeline` array or `timelinePath`, optional `stages`, and returns consecutive gaps, the largest gap, matched stages, missing stages, and stage coverage.
- `timeline_export` — takes a timeline and `format` (`md` or `csv`), optionally writes `outputPath`, and returns the rendered content.

## Date formats

| Input | Parsed date |
|---|---|
| `2026-01-02` | `2026-01-02` |
| `2026年1月2日` | `2026-01-02` |
| `Jan 2, 2026` | `2026-01-02` |
| `2 January 2026` | `2026-01-02` |

Invalid calendar dates (for example `2026-02-30`) are skipped. Multiple dates on one line become separate events; the text between dates becomes each event's description. If a line is `判决：2026-06-30`, the label before the date becomes the description.

## Timeline event shape

```json
{ "date": "2026-01-02", "text": "立案受理", "raw": "2026-01-02", "line": 1, "index": 0 }
```

Only `date` and `text` are used by the gap and export tools; other fields are preserved by `sortTimeline`.

## Default stages

`filing`, `service`, `answer`, `discovery`, `trial`, `judgment`, with Chinese aliases such as 立案、送达、答辩、证据交换、开庭、判决. Pass `stages` to override them:

```json
["filing", "service", "trial", "judgment"]
```

or, for finer matching:

```json
[
  { "stage": "filing", "aliases": ["立案", "起诉"] },
  { "stage": "trial", "aliases": ["开庭", "庭审"] }
]
```

## State files

The plugin reads `textPath` and `timelinePath` and writes no state by default. `timeline_export` writes only when `outputPath` is supplied; it creates parent directories.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-litigation-timeline
```

## Limitation

Extraction is **line-oriented and date-driven**. It does not understand relative dates ("thirty days after service"), ranges, deadlines computed from rules, or events described without an explicit date, and it cannot tell whether a date is a filing date, a hearing date, or a deadline mentioned in the same sentence. Stage matching is keyword-based, so a stage mentioned in passing counts as covered and a stage described with different wording counts as missing. Gap length is a calendar difference in days, not a legal deadline calculation. The CSV guard prefixes formula-leading cells with an apostrophe, which changes the literal value. This is a drafting aid, not a docket, a deadline calculator, or legal advice; verify every date against the court record and applicable procedural rules.

## Test

```sh
node --test test/*.test.js
```

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`）。
