# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Zustandsloser Bewertungsraster-Rechner und -Validator für DSH: berechnet gewichtete Prozentwerte aus manuell vergebenen Teilpunkten und erzeugt offene Bewertungsbögen.

> **Hinweis zur Unabhängigkeit**: `dsh-grading` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Abgabebewertung (`grade_submission`)**: Berechnet die Gesamtwertung anhand eines Rasters; akzeptiert `scores` als `id → score`-Map oder Array `{ id, score, comment }`; ohne `scores` wird ein offener Bewertungsbogen ausgegeben.
- **Rasterprüfung (`grade_rubric`)**: Unterstützt `action: "validate"` zur Strukturprüfung und `action: "list"` zur Anzeige von Kriterien-IDs, Gewichten und Höchstpunkten.
- **Gewichteter Prozentwert & Begrenzung**: Rechnet `Σ(score × weight) / Σ(maxScore × weight) × 100`, begrenzt Punkte auf `[0, maxScore]`, setzt bei Teilbewertung `complete: false`, listet `pending` auf und wertet nur bepunktete Kriterien aus.
- **Zustandslose Verarbeitung**: Liest Inline-Daten oder `rubricPath`/`submissionPath`/`scoresPath`, ohne Dateien zu schreiben.

## Installation

```bash
dsh plugin --profile <name> add dsh-grading
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## Werkzeuge und Eingaben

- **`grade_submission`**: Aggregiert manuelle Teilpunkte oder erstellt ohne `scores` einen offenen Bewertungsbogen.
- **`grade_rubric`**: Validiert Bewertungsraster oder listet IDs, Gewichte und Maximalpunkte.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.2`
- **Berechtigungen**: `tools:register`

## Grenzen und Lizenz

Reiner Raster-Rechner, kein Prüfer: Alle Punkte stammen von Menschen; das Plugin bewertet weder Texte noch erkennt es Plagiate. Lizenz: Apache-2.0.
