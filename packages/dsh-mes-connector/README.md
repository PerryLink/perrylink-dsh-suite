# dsh-mes-connector

Independent community plugin for DeepSeek Harness. **Not affiliated with DeepSeek.**

Offline MES/ERP field mapping. It takes flat JSON records and a declarative mapping, applies a small set of transforms, and returns mapped records plus row errors and mapping validation errors. It reads and writes local JSON only; there is no MES client, network call, or live connector.

## Tools

- `mes_map` — takes `records` or `recordsPath`, and `mapping` or `mappingPath`; returns `ok`, `summary`, mapped `records`, `errors`, `mappingErrors`, and `warnings`.
- `mes_validate` — takes `mapping`; returns `ok`, `errors`, `warnings`, and a structural `summary`. It does not touch records.

## Mapping format

```json
{
  "sourceFields": ["order_no", "qty", "due_date", "line"],
  "targetFields": ["orderNo", "quantity", "dueDate", "lineCode"],
  "rules": [
    { "source": "order_no", "target": "orderNo", "transform": "uppercase" },
    { "source": "qty", "target": "quantity", "transform": "number" },
    { "source": "due_date", "target": "dueDate", "transform": "date" },
    { "source": "line", "target": "lineCode", "transform": "direct" }
  ]
}
```

| Transform | Behaviour |
|---|---|
| `direct` | Copies the value unchanged. |
| `number` | Accepts numbers and numeric strings (commas are removed); returns a JSON number. |
| `date` | Parses the value and returns a UTC ISO 8601 timestamp. |
| `uppercase` | Converts the value to an uppercase string. |

Field names are top-level record keys. Source and target names must be declared in `sourceFields` and `targetFields`; every target should be produced by one rule. A duplicate target is an error, and the first rule wins when mapping still runs.

## State files

This plugin writes no state. `mes_map` reads the records and mapping files given by paths; `mes_validate` reads only the inline mapping.

## Install

Copy this directory into the workspace and add it from **Plugins → Add plugin**, or run:

```sh
dsh plugin --profile <name> add ./dsh-mes-connector
```

## Limitation

This is an **offline mapping and validation** helper. It does not establish a real-time MES, ERP, SCADA, or OPC connection, does not authenticate to any system, and never sends data anywhere. It cannot discover a vendor's schema, handle nested objects or arrays as source paths, or infer unit conversions. `date` uses JavaScript date parsing and normalizes to UTC, so ambiguous or locale-specific date strings may parse differently than expected. The `number` transform removes commas but does not handle currency symbols. Row errors identify problems; they are not a guarantee that the resulting data is semantically correct for a downstream system.

## Test

```sh
node --test test/*.test.js
```

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.5.0-0`).
