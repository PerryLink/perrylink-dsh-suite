# Screenshot Storyboard — dsh-audit-stream

## Shot 1: Append Hash-Chained Events
- Call `audit_append` twice and show the resulting `prevHash` -> `hash` link in `.dsh-audit/stream.jsonl`.

## Shot 2: Tail & Chain Verification
- Run `audit_tail` showing verified chain integrity (`valid: true`) across recent entries.

## Shot 3: CEF Export
- Run `audit_export` with CEF output for SIEM ingestion.
