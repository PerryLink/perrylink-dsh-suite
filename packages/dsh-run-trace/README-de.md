# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Nur-lesende Zusammenfassung von Agent-Laufzeit-Traces und Fehlerklassifizierung für DSH. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.3`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Lange Agent-Traces zeilenweise zu prüfen erschwert das schnelle Erkennen langsamer Tools, hoher Token-Verbräuche und wiederkehrender Fehlerklassen. `dsh-run-trace` liest Trace-Dateien oder Inline-Ereignisse schreibgeschützt aus, fasst Kennzahlen zusammen, zeigt die fünf langsamsten Tools und gruppiert Fehler übersichtlich.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `trace_summarize` | Fasst Dauer, Tokens, Tool-Aufrufe und Statusverteilung zusammen | Akzeptiert `tracePath` oder Inline-`events` plus optionales `limit` (letzte N Ereignisse); liefert `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus` und die 5 `slowestTools` |
| `trace_failures` | Listet fehlgeschlagene Ereignisse mit Kategorie und Zählern | Akzeptiert `tracePath` oder Inline-`events` plus optionales `limit` (Standard `20`); vergibt `category` (`timeout`, `permission`, `tool`, `model`, `context` oder `unknown`) und liefert `byCategory` |

Akzeptiert JSON-Arrays, `{ events }`, Einzelevent oder JSONL; fehlerhafte Einträge werden als `malformed` gezählt und übersprungen.

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-run-trace
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## Schnellstart und Konfiguration

1. **Trace zusammenfassen**: Legen Sie den Trace unter `.dsh-run-trace/trace.jsonl` ab (oder übergeben Sie `tracePath`/`events`) und rufen Sie `trace_summarize` auf.
2. **Fehler kategorisieren**: Rufen Sie `trace_failures` auf, um Fehler nach `timeout`, `permission`, `tool`, `model`, `context` oder `unknown` zu sichten.

Standard-Lesepfad `.dsh-run-trace/trace.jsonl` (überschreibbar); schreibt nichts auf die Festplatte.

## Grenzen, Sicherheit und Dokumentation

- **Schlüsselwort-Triage**: Die Klassifizierung basiert auf Schlüsselwörtern und dient als Ersteinschätzung, nicht als vollständige Ursachenanalyse.
- **Rein lesend**: Sammelt keine Traces selbst, korreliert keine Parent/Child-Spans und liest keine Abrechnungsdaten.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
