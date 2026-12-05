# Sensitive data guard — detail

`dsh-data-guard` finds common sensitive identifiers in text and replaces them with typed markers. It is a local, rule-driven helper for reducing accidental exposure in agent workflows.

## What is implemented

- Built-in regex rules for mobile phone numbers, emails, 18-character Chinese ID cards, common API-key prefixes, and 16–19 digit bank cards.
- Custom rule packs from `.dsh-dataguard/rules.json` or `rulesPath`.
- `scanText` findings with type, severity, start, end, and matched text.
- Overlap resolution in rule order, so specific rules shadow generic ones.
- `redactText` replacement with `[REDACTED:TYPE]`.
- Summary by type, by severity, and highest severity.
- Two Host tools: `data_scan` and `data_redact`.

## What is not implemented

- No ID-card checksum or bank-card Luhn validation.
- No international phone formats, addresses, names, passports, or unstructured secrets.
- No image, PDF, spreadsheet, or binary scanning.
- No automatic interception of prompts, tool output, logs, or files.
- No reversible tokenization or key management; redaction is plain replacement.
- No UI.

## Files

- `lib/logic.js` — pure rules, detection, overlap handling, redaction, and summary logic.
- `index.js` — DSH Host plugin registering `data_scan` and `data_redact`.
- `.dsh-dataguard/rules.json` — optional custom rule pack; missing means built-in defaults.
