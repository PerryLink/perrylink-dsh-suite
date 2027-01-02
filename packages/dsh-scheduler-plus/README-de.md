# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Zweistufiges Plugin für wiederkehrende Aufgaben mit Abhängigkeiten und Wiederholungen für DSH (DeepSeek Shell), das oberhalb des offiziellen `schedule` arbeitet und offizielle Zeitplaneinträge weder ausliest noch ändert, pausiert oder abbricht.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Aufgaben registrieren (`job_add`)**: Legt Aufgaben mit `intervalMinutes`, `command`, `dependsOn` und `retries` an (Standard-ID aus dem Befehl abgeleitet; lehnt Duplikate ab).
- **Status prüfen (`job_list`)**: Zeigt Status (`pending` / `ok` / `running` / `failed` / `done`), `nextRun`, Fälligkeit, blockierende Abhängigkeiten und Fehlerzähler.
- **Zweistufiger Dispatch (`job_run`)**: Der erste Aufruf liefert fällige Befehle und markiert sie als `running`; der zweite Aufruf mit `id` und `result: "ok" | "failed"` speichert das Ergebnis und berechnet den nächsten Lauf (mit `id` auch vor `nextRun`).
- **Abhängigkeiten und Retries**: Eine Abhängigkeit gilt nach mindestens einem erfolgreichen Lauf (`ok` oder `done`) als erfüllt; jeder Fehlschlag verbraucht einen Retry bis zum Status `failed`.

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

Berechtigungen: `tools:register`, `fs:read`, `fs:write`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "job_add",
  "arguments": {
    "intervalMinutes": 30,
    "command": "sync-metrics",
    "dependsOn": ["fetch-raw"],
    "retries": 2
  }
}
```

Prüfen Sie danach mit `job_list` die fälligen Aufgaben und melden Sie mit `job_run` Ausführung und Ergebnis (`ok` oder `failed`).

## Lokaler Speicher und Grenzen

- **Speicher**: Lokale Datei `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).
- **Grenzen**: Startet keine Shell-Prozesse und nutzt keinen Hintergrund-Timer; eine nach Absturz in `running` hängende Aufgabe wird über `job_run` mit `{ id, result: "failed" }` zurückgesetzt; einzelne lokale JSON-Datei ohne Locking, Multi-Host-Koordination oder Cron-Parser.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0
