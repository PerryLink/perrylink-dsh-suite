# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokales Plugin für strukturierte Aufgabenübergaben in DSH (DeepSeek Shell), das Ziele, abgeschlossene Schritte, offene Punkte, zugehörige Dateien und wichtige Entscheidungen zwischen Agenten, Sitzungen oder Schichten festhält.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Übergabe anlegen (`handoff_create`)**: Erstellt einen Eintrag `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` und hängt ihn an den lokalen Speicher an.
- **Übergabe annehmen (`handoff_accept`)**: Markiert die Übergabe mit `acceptedAt` und `acceptedBy` als angenommen; wiederholte Aufrufe bleiben idempotent.
- **Auflisten und filtern (`handoff_list`)**: Zeigt Übergaben neueste zuerst, filterbar nach `status`, `to`, `from` oder Stichwort `q`, und erzeugt lesbare Markdown-Zusammenfassungen.

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-task-handoff
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Berechtigungen: `tools:register`, `fs:read`, `fs:write`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Regressionstest vor Release abschließen",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Alle Kerntests bestehen",
      "done": ["Abhängigkeitsliste aktualisiert"],
      "pending": ["Smoke-Tests ausführen"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Hauptversion unverändert lassen"]
    }
  }
}
```

Der Empfänger kann mit `handoff_list` nach `to` und `status: "pending"` filtern, den Kontext prüfen und mit `handoff_accept` die Übernahme protokollieren.

## Lokaler Speicher und Grenzen

- **Speicher**: Standardmäßig `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`), über das Argument `path` überschreibbar.
- **Grenzen**: Lokales Koordinationsprotokoll, kein Message-Bus; benachrichtigt Empfänger nicht, erzwingt kein Lesen und synchronisiert nicht zwischen Rechnern; einfache JSON-Datei ohne Dateisperre, sodass parallele Schreibvorgänge sich überschreiben können.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0
