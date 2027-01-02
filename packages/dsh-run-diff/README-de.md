# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Nur-lesender Aggregat-Vergleich zweier DSH-Läufe für Schritte, Tokens, Laufzeit, Werkzeugnutzung und Fehler. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.2`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Nach Prompt-Änderungen, Modellwechseln oder Tool-Anpassungen ist der manuelle Vergleich zweier Rohtraces mühsam. `dsh-run-diff` vergleicht zwei Läufe schreibgeschützt (Inline-Arrays, `{ events }`, JSON oder JSONL) und liefert aggregierte Deltas sowie `topChanges` sortiert nach absoluter Abweichung.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `diff_runs` | Vergleicht aggregierte Kennzahlen, Tool-Zählungen und Fehler zweier Läufe | Akzeptiert `a`/`aPath` und `b`/`bPath` (Standard `.dsh-run-diff/a.json` und `.dsh-run-diff/b.json`); liefert Deltas für `steps`, `tokensIn`, `tokensOut`, `durationMs`, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}` sowie nach absolutem Delta sortierte `topChanges` |

Fehlertoleranz: Nicht parsbare JSONL-Zeilen werden unter `malformed` gezählt, ohne den Vergleich abzubrechen; negative oder nicht-numerische Werte zählen als `0`.

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-run-diff
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## Schnellstart und Konfiguration

1. **Standarddateien**: Legen Sie Basis- und Kandidaten-Trace unter `.dsh-run-diff/a.json` und `.dsh-run-diff/b.json` ab und rufen Sie `diff_runs` auf.
2. **Eigene Eingaben**: Übergeben Sie `a`/`aPath` und `b`/`bPath` als JSON, JSONL, Array oder `{ events }`, um Deltas und `topChanges` zu prüfen.

Rein lesend ohne globale Konfiguration und ohne Schreibzugriffe auf die Festplatte.

## Grenzen, Sicherheit und Dokumentation

- **Nur aggregierte Statistiken**: Führt Traces nicht erneut aus und setzt sie nicht fort, ordnet keine Ereignisse per ID zu, richtet keine Zeitstempel aus, vergleicht keinen Prompt-/Ausgabetext, weist Tokens nicht pro Tool zu und fällt kein Regressionsurteil.
- **Null Schreibzugriffe**: Liest ausschließlich die angegebenen Eingaben und speichert keinen Zustand.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
