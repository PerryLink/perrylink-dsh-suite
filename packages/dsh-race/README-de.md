# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Nur-lesende Planung von Multi-Modell-Wettbewerben und gewichtete Bewertungsmatrix für DSH. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.2`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Vor einem parallelen Modellvergleich müssen die Modell × Prompt-Matrix und das abstrakte Kostenbudget klar sein, und danach braucht es ein deterministisches gewichtetes Ranking. `dsh-race` trennt Planung und Punkteberechnung sauber als lokale Nur-Lese-Werkzeuge von tatsächlichen Modellaufrufen.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `race_plan` | Erweitert ein Rennen in Modell × Prompt-Läufe mit Kostenübersicht | Akzeptiert Inline-`race` oder `path` (Standard `.dsh-race/races.json`); nutzt `task`, wenn `prompts` fehlt; liefert Kosten pro Lauf, geschätzte Gesamtkosten, günstigstes Modell und Modell mit höchster Qualität |
| `race_score` | Bewertet und sortiert Modelle anhand einer gewichteten Rubrik | Akzeptiert `{ model, scores }` sowie `{ criteria }` oder `{ weights, max }`; begrenzt auf `0..max`, wertet fehlende/nicht-numerische Einträge als `0`, löst Gleichstände nach niedrigerem `cost` und dann Modellname auf; liefert `winner`, `gap`, `ties` und fehlende Modelle |

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-race
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## Schnellstart und Konfiguration

1. **Läufe planen**: Legen Sie `.dsh-race/races.json` an (oder übergeben Sie `path` / Inline-`race`) und rufen Sie `race_plan` auf, um Matrix und Gesamtkosten zu prüfen.
2. **Ergebnisse bewerten**: Übergeben Sie Bewertungen an `race_score` mit `{ criteria }` (oder `{ weights, max }`), um Sieger, Abstand, Gleichstände und fehlende Modelle zu ermitteln.

Liest standardmäßig `.dsh-race/races.json` (überschreibbar) und schreibt nichts auf die Festplatte.

## Grenzen, Sicherheit und Dokumentation

- **Nur Planung und Bewertung**: Kein Modell-Router; ruft keine Modell-APIs auf, führt keine Prompts aus, misst keine Latenz und prüft keine Antworten.
- **Abstrakte Kosteneinheit**: `cost` ist eine vom Aufrufer definierte abstrakte Einheit, keine Echtzeit-Abrechnung.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
