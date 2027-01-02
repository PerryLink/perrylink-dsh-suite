# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin für ein lokales Legal-Hold-Register mit Vollständigkeitsprüfung und Freigabeprotokoll (Version `0.1.2`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder E-Discovery-Plattformen verbunden.

## Funktionsumfang

`dsh-legal-hold` speichert Einträge in `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, über `path` anpassbar) und registriert drei Werkzeuge:

- `hold_create`: legt `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` an und hängt den Eintrag an.
- `hold_check`: prüft Inline-Einträge, eine gespeicherte `id` oder alle Einträge und meldet `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt` sowie `invalid-startedAt`.
- `hold_release`: protokolliert die Freigabe mit Zeitstempel und optionaler Notiz (idempotent).

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Mit `hold_create` einen Vorgang (`matter`, `custodians`, `sources`, `startedAt`) anlegen.
2. Mit `hold_check` Pflichtfelder und Zeitstempel prüfen.
3. Bei Abschluss mit `hold_release` die Freigabe festhalten.

## Grenzen und Hinweis

- Reine lokale Protokollhilfe; keine Rechtsberatung und kein Beweissicherungssystem.
- Friert keine Daten ein, benachrichtigt keine Verwahrer und bietet weder Dateisperre noch revisionssicheres Audit-Log.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
