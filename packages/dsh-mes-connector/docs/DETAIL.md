# MES connector — detail

`dsh-mes-connector` is a Host-only, offline mapping tool. The mapping contract is data, not code, so a new interface means editing JSON rather than the plugin.

## Implemented

- Mapping normalization with safe defaults for malformed input.
- Validation of missing field lists, non-string/empty field names, duplicate fields, empty rules, missing rule sources/targets/transforms, unknown transforms, rules that reference undeclared fields, duplicate targets, and unused fields.
- Four transforms: `direct`, `number` (numeric strings and thousands separators), `date` (UTC ISO 8601), `uppercase`.
- Per-row errors for missing values and failed transforms; invalid rows are skipped and remain identifiable by 1-based row number.
- Run summary: input rows, mapped rows, target fields, rules, transform counts, row errors, mapping errors, warnings.
- `mes_map` and `mes_validate` Host tools with inline and file-path inputs.

## Not implemented

- No live MES/ERP/SCADA/OPC connection, credentials, polling, or network I/O.
- No nested field paths, arrays, joins, lookups, aggregation, or unit conversion.
- No schema validation beyond the mapping itself and no data-quality rules.
- No write-back to a target system; output is returned to the caller.
- No UI and no persisted run history.

## Files

- `lib/logic.js` — pure mapping logic (`validateMapping`, `mapRecords`, `normalizeMapping`, `summary`).
- `test/logic.test.js` — nine `node:test` cases.
- `index.js` — registers `mes_map` and `mes_validate` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
