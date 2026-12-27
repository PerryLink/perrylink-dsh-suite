# dsh-data-guard

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Scans text for common sensitive identifiers and redacts them before the text is stored, shared, or sent to another tool. Detection is local and regex-based; nothing leaves the machine.

## Tools

- `data_scan` — scan inline `text` or a `textPath` file. Returns `{ type, severity, start, end, match }` findings plus counts by type/severity and the highest severity.
- `data_redact` — replace each finding with `[REDACTED:TYPE]` and return the redacted text with the replacement count.

Built-in types: `phone`, `email`, `id_card`, `api_key`, `bank_card`. Severity defaults: `id_card` and `api_key` critical, `phone` and `bank_card` high, `email` medium.

## Rules

Rules are optional JSON:

```json
{
  "rules": [
    { "type": "employee_id", "severity": "high", "pattern": "EMP-\\d{4}", "flags": "g" }
  ]
}
```

If `.dsh-dataguard/rules.json` does not exist, the built-in pack above is used. If it exists, it replaces the built-in pack. A `g` flag is always added; `i`, `m`, `s`, and `u` are preserved. Invalid rules are skipped rather than failing the scan. Overlapping matches are resolved in rule order, so the specific `id_card` rule wins over the generic `bank_card` rule.

## State files

- `.dsh-dataguard/rules.json` — optional read-only custom rule pack.

The plugin writes no files.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-data-guard
```

## Limitation

This is a heuristic regex guard, not a data-classification system. It can miss formatted, spaced, hyphenated, international, or obfuscated identifiers, and it can flag look-alike numbers. It does not validate ID-card checksums or bank-card Luhn checks, scan images/PDFs/spreadsheets, or intercept text automatically. Redaction is irreversible in the returned text, but the original input may still exist in prompts, logs, or transcripts. Review findings before treating the output as compliant.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
