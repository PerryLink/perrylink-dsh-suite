# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokaler Regel-Executor für Datenaufbewahrung und Lösch-/Schwärzungspläne auf JSON- und JSONL-Datensätzen in DSH.

> **Hinweis zur Unabhängigkeit**: `dsh-forget` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Schreibgeschützte Planung (`forget_plan`)**: Wertet Regeln ohne Dateimodifikation aus und liefert je Datensatz die Aktion (`delete` / `redact` / `keep`), Zählwerte, `ageDays` sowie passende Regel-IDs.
- **Sichere Anwendung (`forget_apply`)**: Verwendet standardmäßig `dryRun: true`; nur bei `dryRun: false` wird in `outputPath` (Standard `.dsh-forget/records.applied.json`) geschrieben, ein Überschreiben der Quelldatei wird abgelehnt.
- **Erster Treffer gewinnt**: Die erste passende Regel greift (`keep` ermöglicht Ausnahmen); `match.type` akzeptiert String, Array oder Weglassung; `olderThanDays` prüft `>=` relativ zu `now` (ungültige Zeitstempel treffen nicht zu, `ageDays: -1`).
- **Metadatenerhaltende Schwärzung**: `redact` behält `id`, `type`, Zeitstempel, `tags` und `tenant`, ersetzt übrige Felder durch `[REDACTED]` und protokolliert `redactedFields`.

## Installation

```bash
dsh plugin --profile <name> add dsh-forget
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## Werkzeuge und Zustandsdateien

- **`forget_plan`**: Liest JSON-Array, `{ "records": [...] }`, Einzelobjekt oder JSONL und erstellt den Lösch-/Schwärzungsplan.
- **`forget_apply`**: Schreibt das transformierte Ergebnis separat. Standard-Zustandsdateien: `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.3`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`

## Grenzen und Lizenz

Das Plugin transformiert lediglich lokale Datensätze und ersetzt keine sichere Datenlöschung über Backups, Snapshots oder Logs hinweg. Lizenz: Apache-2.0.
