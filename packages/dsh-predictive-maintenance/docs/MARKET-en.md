# dsh-predictive-maintenance Market Overview (English)

## Positioning

An offline, stateless heuristic risk-scoring and horizon-planning plugin for DSH that turns equipment inspection snapshots into explainable 0–100 risk scores and prioritized maintenance schedules.

## Problem & Value

- **Scattered telemetry**: Runtime hours, cycle counts, temperature, vibration, and days since last service are often spread across spreadsheets without consistent prioritization.
- **Heavy platform overhead**: Many sites need transparent triage before investing in live telemetry pipelines or ML infrastructure.
- **How this plugin helps**: Using five configurable weighted metrics (`runtimeHours`, `cycles`, `temperatureC`, `vibrationMm`, `lastServiceDays`), `maintenance_score` produces a 0–100 score, severity band, and reasons, while `maintenance_plan` filters due work within `horizonDays` and tracks `deferred` and `incomplete` assets.

## Key Scenarios

1. **Weekly or monthly maintenance triage**: Feed asset snapshots to generate an ordered 30-day work list across immediate, urgent, and planned bands.
2. **Site-specific threshold tuning**: Override default warn/crit cutoffs via `thresholds` for high-load equipment.
3. **Inspection completeness audits**: Spot assets with missing readings via `missing` lists and `incomplete` counters.

## Explicit Boundaries

- Heuristic threshold scoring only—not a trained ML model, not time-series or RUL forecasting, and not a replacement for OEM safety limits.
- Connects to no sensors, historians, PLC, SCADA, MES, or network endpoints and writes no state to disk.
