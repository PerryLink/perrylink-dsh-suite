# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin für ein lokales JSONL-Laborbuch mit Protokollierung, Suche und Markdown-Export (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Weder mit dem DSH-Kernprojekt noch mit einer offiziellen ELN-Plattform verbunden.

## Funktionsumfang

`dsh-lab-notebook` hängt Experimenteinträge an `.dsh-lab/notebook.jsonl` an und registriert drei Werkzeuge:

- `lab_add`: fügt `{ id, ts, title, body, tags, attachments }` hinzu, normalisiert Tags/Anhänge, versieht doppelte IDs mit Suffix und setzt bei fehlendem `ts` die aktuelle Zeit.
- `lab_query`: filtert nach exaktem Tag, Freitext und inklusivem ISO-Datumsbereich und liefert die neuesten Treffer chronologisch.
- `lab_export`: exportiert das gesamte Buch chronologisch als Markdown (Standard `.dsh-lab/notebook.md`) und gibt den Inhalt zurück.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Experimente mit `lab_add` protokollieren (Titel, Text, Tags, Anhangsverweise).
2. Einträge mit `lab_query` nach Tag, Text oder ISO-Zeitraum filtern.
3. Chronologisches Markdown mit `lab_export` ausgeben.

## Grenzen

- Lokales JSONL ohne Dateisperre (`.dsh-lab/notebook.jsonl`); parallele Zugriffe können Zeilen vermischen.
- Keine Signatur, Verschlüsselung, Zugriffskontrolle oder Dateikopie von Anhängen (nur Pfadverweise).
- Abfragen scannen die gesamte Datei.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
