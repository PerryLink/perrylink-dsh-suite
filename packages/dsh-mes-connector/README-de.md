# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin für deklaratives Offline-MES/ERP-Feldmapping und Validierung flacher JSON-Datensätze (Version `0.1.2`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder MES/ERP/SCADA-Anbietern verbunden.

## Funktionsumfang

`dsh-mes-connector` speichert keinen Zustand, liest ausschließlich lokales JSON und registriert zwei Werkzeuge:

- `mes_map`: verarbeitet `records`/`recordsPath` samt `mapping`/`mappingPath` und liefert `ok`, `summary`, gemappte `records`, `errors`, `mappingErrors` und `warnings`. Unterstützt `direct`, `number` (entfernt Kommas), `date` (UTC ISO 8601) und `uppercase` auf in `sourceFields`/`targetFields` deklarierten Top-Level-Feldern (doppeltes Ziel ist ein Fehler; bei Fortsetzung gewinnt die erste Regel).
- `mes_validate`: prüft das Inline-`mapping` ohne Datensätze anzufassen und liefert `ok`, `errors`, `warnings` und `summary`.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`

## Schnellstart

1. Deklaratives Mapping mit `mes_validate` prüfen.
2. Lokale JSON-Datensätze mit `mes_map` umwandeln und Zeilenfehler prüfen.

## Grenzen

- Reines Offline-Mapping- und Prüfhilfsmittel; keine Live-Verbindung zu MES/ERP/SCADA/OPC, keine Authentifizierung, kein Netzwerkverkehr.
- Nur Top-Level-Schlüssel (keine verschachtelten Pfade, keine Schema-Erkennung, keine Einheitenumrechnung); `number` verarbeitet keine Währungssymbole.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
