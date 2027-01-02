# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokales DSH-Plugin für Multi-Modell-Abstimmungen, konfidenzgewichtete Auszählung und Abweichungsberichte (Version `0.1.1`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder Modellanbietern verbunden.

## Funktionsumfang

`dsh-llm-jury` speichert Stimmen atomar in `.dsh-vote/votes.json` (über `path` änderbar) und registriert zwei Werkzeuge:

- `vote_collect`: fügt `{ model, answer, confidence, weight? }` zu einer Frage hinzu; lehnt leere Fragen/Antworten ab, setzt `confidence` (`0..1`) standardmäßig auf `0.5` und nicht-negatives `weight` auf `1`.
- `vote_tally` (nur lesend): gruppiert gleichwertige Antworten ohne Berücksichtigung von Groß-/Kleinschreibung und Leerzeichen, liefert Gewinner, Anteil am effektiven Gewicht (`weight × confidence`), `agreement`, `disagreement = 1 - agreement`, Gegenstimmen sowie Konsens-Label (`unanimous` 1 Gruppe, `strong` ≥75 %, `lean` ≥50 %, `split` <50 %, `none` keine Stimmen).

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Jede Modellantwort mit `vote_collect` erfassen.
2. Mit `vote_tally` gewichteten Gewinner, Konsens und Gegenstimmen abrufen.

## Grenzen

- Reine Arithmetik auf selbst gemeldeten Werten; kein Wahrheitsbeweis oder Orakel.
- Prüft Antworten nicht inhaltlich, erkennt keine Doppelabstimmungen und authentifiziert keine Modelle.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
