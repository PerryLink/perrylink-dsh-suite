# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deklaratives ETL-Pipeline-Planungs-, Laufregister- und Lineage-Plugin für DeepSeek Harness.** Prüft und sortiert ETL-Abhängigkeitsgraphen topologisch, protokolliert Läufe in lokalem JSONL und zeigt Daten-Lineage-Kanten ohne echte Datenbewegung. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-etl
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-etl
```

Beispiel im Chat:

> Sortiere `.dsh-etl/pipelines.json` mit `etl_plan`, prüfe Kanten mit `etl_lineage` oder protokolliere einen Lauf mit `etl_run`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-etl
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `etl_plan` | Normalisiert, sortiert topologisch und erkennt Zyklen | Inline oder `.dsh-etl/pipelines.json` (`pipelineId` optional); liefert Reihenfolge und Abhängigkeitsfehler |
| `etl_run` | Führt mit No-op-Handler aus und schreibt Laufregister | Pipeline und optional `dryRun`; hängt an `.dsh-etl/runs.jsonl` an außer bei `dryRun: true` |
| `etl_lineage` | Liefert Pipeline-Knoten und Lineage-Kanten | Knoten, Abhängigkeitskanten und Output-zu-Input-Kanten |

## Zustandsdateien und Grenzen

- **Standarddateien**: `.dsh-etl/pipelines.json` und `.dsh-etl/runs.jsonl`.
- **Planer, keine Ausführungs-Engine**: Liest, transformiert oder schreibt **keine** Datensätze, verbindet keine Warehouses und bietet weder Scheduling noch Parallelisierung.
- **Geltungsbereich**: `etl_run` nutzt einen No-op-Handler und markiert Schritte als erfolgreich; Pfade sind opake Strings.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
