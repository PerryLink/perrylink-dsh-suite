# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline-DSH-Plugin für Arbeitserlaubnis-Prüfungen (Permit-to-Work), Genehmigungsprotokolle und Gültigkeitskontrollen (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder EHS/MES-Anbietern verbunden.

## Funktionsumfang

`dsh-permit-to-work` registriert zwei Werkzeuge:

- `permit_check` (nur lesend): prüft `permit`/`permitPath` sowie optional `now` auf Pflichtfelder, Hochrisiko-Schutzmaßnahmen (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), erforderliche Freigaben (`area-authority`, `safety`) und Gültigkeitsfenster und liefert `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` und `summary`.
- `permit_approve`: trägt eine Freigabe in `permitPath` ein und schreibt nach `outPath` (oder überschreibt `permitPath`); lehnt doppelte Rollen, Zukunftsdaten, abgelaufene/beendete Scheine, ungültige Daten und wegen fehlender Schutzmaßnahmen blockierte Scheine ab.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Mit `permit_check` Maßnahmen, Freigaben und Gültigkeitszeitraum prüfen.
2. Mit `permit_approve` Bereichs- und Sicherheitsfreigaben erfassen.

## Grenzen und Hinweis

- Reine Checklisten- und Protokollhilfe; kein amtliches Freigabesystem und keine rechtliche oder sicherheitstechnische Genehmigung.
- Eingebaute Maßnahmen/Rollen sind Beispiele mit Teilstring-Abgleich; prüft keine Signaturen, Schulungen, Gasmesswerte oder Identitäten und hat keine Live-Verbindung zu EHS/MES.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
