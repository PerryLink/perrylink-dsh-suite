# Predictive maintenance — detail

`dsh-predictive-maintenance` turns asset snapshots into a comparable risk score and a due-date band. It is deliberately stateless and deterministic.

## Implemented

- Five weighted metrics with default warning/critical thresholds.
- Threshold normalization: `{ warn, critical }` objects, bare critical numbers, partial overrides, and safe fallback on malformed values.
- Continuous 0–100 score with a linear ramp from warning to critical, level labels, per-metric reasons (including below-warning `info` contributions), and missing-metric reporting.
- Plan bands (immediate / urgent / planned / watch / monitor), horizon filtering, deferral counts, and recommendations.
- Deterministic ordering by due band, score, and asset id.
- `maintenance_score` and `maintenance_plan` Host tools with inline and file-path inputs.

## Not implemented

- No sensor, PLC, SCADA, historian, or MES connection and no network I/O.
- No time-series storage, trend analysis, anomaly detection, ML model, failure probability, or remaining-useful-life estimate.
- No spare-parts, labour, cost, downtime, or crew scheduling.
- No custom metric weights and no per-asset threshold overrides in `maintenance_plan`.
- No UI and no persisted plan history.

## Files

- `lib/logic.js` — pure scoring and planning (`scoreAsset`, `planMaintenance`, `normalizeThresholds`, `METRICS`, `DEFAULT_THRESHOLDS`).
- `test/logic.test.js` — eight `node:test` cases.
- `index.js` — registers `maintenance_score` and `maintenance_plan` via `defineTool`.
- `cordis.patch.yml` — inserts the plugin row.
- `locale/en.json`, `locale/zh.json` — plugin title and description.
