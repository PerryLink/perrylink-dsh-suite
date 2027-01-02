# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin für PIPL/GDPR-Vorab-Datenschutzfolgenabschätzungen und eine Acht-Punkte-Kontrollliste (Paket `@perrylink/dsh-pia-review`, Version `0.1.1`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt, Aufsichtsbehörden oder Kanzleien verbunden.

## Funktionsumfang

`@perrylink/dsh-pia-review` schreibt keinen Zustand, führt keine Netzwerkaufrufe aus (liest nur optional `inputPath`) und registriert zwei Werkzeuge:

- `privacy_assess`: prüft `input` oder `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) und liefert `risk`, `score`, `findings`, `missingControls`, `recommendations` sowie `summary` (fehlende Angaben, sensible Daten ohne gesonderte Einwilligung, Drittlandtransfer ohne Mechanismus, Drittanbieter ohne AVV/DPA, DSFA-Auslöser).
- `privacy_checklist`: liefert die Acht-Punkte-Checkliste samt geforderten Nachweisen und Rechtsgrundlagen.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`

## Schnellstart

1. Verarbeitungsplan-JSON mit `privacy_assess` vorab prüfen.
2. Mit `privacy_checklist` Nachweise für Rechtsabteilung oder Datenschutzbeauftragten zusammenstellen.

## Grenzen und Hinweis

- Reine Vorab-Prüfhilfe, keine Rechtsberatung und keine PIPL/GDPR-Konformitätszertifizierung.
- Basiert heuristisch auf übergebenen Feldern und Schlüsselwörtern; prüft keine realen Einwilligungen, Verträge oder Sicherheitsmaßnahmen. Ziehen Sie Fachanwälte oder DSB hinzu.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
