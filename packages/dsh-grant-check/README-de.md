# dsh-grant-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Zustandsloser Vorab-Checklistenprüfer für Förderanträge in DSH: prüft Klartext und strukturierte Budgetdaten gegen konfigurierbare Abschnitts-, Regex- und Summenregeln.

> **Hinweis zur Unabhängigkeit**: `dsh-grant-check` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt, die NSFC oder eine Förderorganisation.

## Kernfunktionen

- **Antrags-Vorabprüfung (`grant_check`)**: Akzeptiert `text`/`textPath`, optionale Budgetdaten `data`/`dataPath` sowie `checklistPath` und liefert `findings` und `summary` (bestanden/fehlgeschlagen/übersprungen und Punktzahl).
- **Mitgelieferte Beispiel-Checkliste (`checklists/nsfc.json`)**: Enthält 8 inoffizielle NSFC-ähnliche Beispielregeln: `NSFC-01` Abschnitt 立项依据 (≥80 Zeichen), `NSFC-02` 研究内容 (≥60), `NSFC-03` 研究基础 (≥40), `NSFC-04` Budgetsumme, `NSFC-05` Ethik-Regex, `NSFC-06` Zeitplan-Regex, `NSFC-07` Literaturabschnitt, `NSFC-08` Unterschrift-/Stempel-Regex.
- **3 Regeltypen**: Unterstützt `section` (`aliases`, `minChars`), `regex` (`required`/`forbidden`) und `sum` (`itemsField`, `totalField`, `amountKeys`, `tolerance`; fehlende Daten werden als `no-data` übersprungen).
- **Zustandslos**: Schreibt keinerlei Zustandsdateien auf die Festplatte.

## Installation

```bash
dsh plugin --profile <name> add dsh-grant-check
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-grant-check
```

## Werkzeuge und Checklisten

- **`grant_check`**: Prüft Antragsklartext und optionale Budgetdaten gegen die mitgelieferte oder eine eigene Checkliste.
- **`checklists/nsfc.json`**: Inoffizielle Beispiel-Checkliste; über `checklistPath` durch eigene Förder-Checklisten ersetzbar.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.3`
- **Berechtigungen**: `tools:register`

## Grenzen und Lizenz

Nur lexikalische Vorabprüfung: kein PDF/DOCX-Parsing, keine Echtheits-, Siegel- oder Scan-Prüfung, keine Rechts-/Finanz-/Förderberatung; `100/100` garantiert keine Annahme. Lizenz: Apache-2.0.
