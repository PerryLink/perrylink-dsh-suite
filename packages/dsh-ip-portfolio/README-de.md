# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin für ein lokales IP-Register (Patente, Marken, Urheberrechte), Verlängerungsprüfungen und Berichte (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Weder mit dem DSH-Kernprojekt noch mit einem offiziellen Marken- oder Patentamt verbunden.

## Funktionsumfang

`dsh-ip-portfolio` verwaltet IP-Einträge in einer lokalen JSON-Datei (`.dsh-ip/portfolio.json`) über drei Werkzeuge:

- `ip_add`: fügt ein `patent`, `trademark` oder `copyright` hinzu (erzeugt `id` bei Bedarf automatisch und hängt bei Duplikaten ein Suffix an; `status`: `draft` / `pending` / `active` Standard / `expired` / `abandoned` / `renewed`).
- `ip_check`: meldet fehlende Felder, ungültige Daten, Datumsreihenfolge-Fehler, abgelaufene Einträge, anstehende Verlängerungen im konfigurierbaren Zeitfenster und fehlende Verlängerungsdaten.
- `ip_report`: erzeugt einen Markdown- oder CSV-Bericht (schreibt nur bei gesetztem `outPath` in eine Datei).

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Schutzrechte mit `ip_add` erfassen (Typ, Titel, Jurisdiktion, Daten, Status).
2. Mit `ip_check` Fristen, Abläufe und fehlende Angaben prüfen.
3. Mit `ip_report` eine Markdown- oder CSV-Übersicht erstellen (`portfolioPath` überschreibt `.dsh-ip/portfolio.json`).

## Grenzen und Hinweis

- Reine lokale Register- und Erinnerungshilfe; keine Rechtsberatung.
- Fragt keine amtlichen Register ab, prüft keine Inhaberschaft und reicht keine Verlängerungen ein.
- Der Zustand liegt lokal in `.dsh-ip/portfolio.json` (`{ "assets": [...] }`).

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
