# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin zur datumsbasierten Prozess-Zeitleistenextraktion, Phasenlückenanalyse und Markdown/CSV-Ausgabe (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder gerichtlichen Aktensystemen verbunden.

## Funktionsumfang

`dsh-litigation-timeline` speichert standardmäßig keinen Zustand (schreibt nur bei gesetztem `outputPath`) und registriert drei Werkzeuge:

- `timeline_extract`: liest `text` oder `textPath` und liefert chronologisch sortierte `{ date, text, raw, line, index }`-Ereignisse; parst `2026-01-02`, `2026年1月2日`, `Jan 2, 2026`, `2 January 2026`, überspringt ungültige Daten wie `2026-02-30` und teilt mehrere Daten pro Zeile auf.
- `timeline_gaps`: ermittelt aufeinanderfolgende Abstände, größten Abstand, gefundene/fehlende Phasen und Phasenabdeckung (Standardphasen: `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` samt chinesischer Aliase).
- `timeline_export`: exportiert `md` oder `csv`; schreibt nur mit `outputPath` (erstellt übergeordnete Ordner) und schützt CSV-Formelzellen mit führendem `'`.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Mit `timeline_extract` datierte Ereignisse aus Notizen oder Dateien extrahieren.
2. Mit `timeline_gaps` Lücken und Phasenabdeckung prüfen.
3. Mit `timeline_export` Markdown oder formelgeschütztes CSV ausgeben.

## Grenzen und Hinweis

- Zeilen- und datumsbasierte Entwurfshilfe; keine Rechtsberatung und kein amtliches Gerichtsregister.
- Keine relativen Daten, Datumsbereiche oder gesetzlichen Fristregeln; Phasenabgleich per Schlüsselwort, Abstände nur in Kalendertagen.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
