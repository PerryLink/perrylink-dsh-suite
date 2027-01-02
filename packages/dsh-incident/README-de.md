# dsh-incident

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokales Ein-Datei-Vorfallregister und Markdown-Postmortem-Reporter für DSH mit Schweregrad-Aliasen und MTTR-Berechnung.

> **Hinweis zur Unabhängigkeit**: `dsh-incident` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Vorfall eröffnen (`incident_open`)**: Legt einen Vorfall mit `title`, optionaler `id` (Auto `INC-N`), `severity`, `status`, Zeitstempeln, `rootCause`, `timeline` und `actions` an.
- **Vorfall aktualisieren (`incident_update`)**: Aktualisiert per `id`—ersetzt `status`/`severity`/`rootCause`/Zeitstempel und hängt `timeline`/`actions` an; Wechsel zu `resolved` setzt `resolvedAt`, Verlassen löscht es.
- **Markdown-Berichte & MTTR (`incident_report`)**: Erzeugt Markdown für eine `id` oder das gesamte Register inklusive Schweregrad-Zählung und MTTR, optional gespeichert unter `outPath`.
- **Aliase & MTTR-Formel**: Normalisiert `sev1`–`sev4` → `critical`/`high`/`medium`/`low`, `closed`/`fixed` → `resolved`, `triage`/`ack` → `investigating`; MTTR ist der Mittelwert aus `resolvedAt - startedAt` (Fallback `detectedAt`) aller `resolved`-Vorfälle mit gültigen Zeitstempeln.

## Installation

```bash
dsh plugin --profile <name> add dsh-incident
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-incident
```

## Werkzeuge und Zustandsdatei

- **`incident_open` / `incident_update` / `incident_report`**: Verwalten `.dsh-incident/incidents.json` und exportieren Markdown-Berichte optional nach `outPath`.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.3`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`

## Grenzen und Lizenz

Lokales Ein-Datei-Register ohne Nebenläufigkeitskontrolle (gleichzeitige Schreibvorgänge können sich überschreiben); kein Paging oder Abgleich mit PagerDuty/Jira und keine Zeitzonen-Normalisierung. Lizenz: Apache-2.0.
