# dsh-mes-connector Market Overview (EN)

## Positioning

An offline declarative MES/ERP field mapping and validation helper for flat JSON records in DSH, producing mapped records alongside row-level errors and mapping warnings.

## Key Workflows

- **Mapping Preflight**: `mes_validate` checks `sourceFields`, `targetFields`, and `rules` without touching records.
- **Offline Batch Mapping**: `mes_map` applies `direct`, `number`, `date` (UTC ISO 8601), and `uppercase` transforms and returns `ok`, `summary`, `records`, `errors`, `mappingErrors`, and `warnings`.

## Explicit Boundaries

- Offline mapping helper only; no live MES/ERP/SCADA/OPC connection, authentication, or network calls.
- Top-level flat keys only (no nested object/array paths, schema discovery, unit conversion, or currency symbol handling).
