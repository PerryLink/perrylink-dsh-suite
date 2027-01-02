# dsh-data-guard Screenshot Storyboard

1. **Install & Activation**: Run `dsh plugin --profile <name> add dsh-data-guard` and confirm `data_scan` and `data_redact` are registered.
2. **Scan Sensitive Identifiers**: Run `data_scan` on sample text containing email, phone, and API key to inspect findings and highest severity.
3. **Redact Output**: Run `data_redact` showing `[REDACTED:TYPE]` replacements and total replacement count.
