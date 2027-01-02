# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Wandelt Agent-Traces in wiederholbare Regressionspläne um und vergleicht reale Läufe anhand erwarteter SHA-256-Ergebnis-Hashes. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.3`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Für Regressionstests von Agent-Toolchains braucht es einen reproduzierbaren Ablaufplan aus bisherigen Traces, gegen den spätere Läufe geprüft werden. `dsh-run-replay` extrahiert Tool-Schritte mit kanonischen SHA-256-Hashes und meldet fehlende, vertauschte, abweichende oder unerwartete Aufrufe.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `replay_plan` | Erzeugt einen Replay-Plan von Tool-Schritten aus einem Trace | Akzeptiert `tracePath` oder Inline-`events`; liefert `tool`, `eventIndex`, `ts`, `args` (`keys`/`chars`/`preview`/`hash`) und `expected` (`status`/`resultHash`/`errorHash`); schreibt `.dsh-run-replay/plan.json` außer bei `dryRun: true` |
| `replay_diff` | Vergleicht einen Plan mit tatsächlichen Tool-Aufrufen/Ereignissen | Akzeptiert `planPath`/`plan` und `actualPath`/`actual`; liefert `ok`, Zähler sowie `missing`, `order`, `mismatch`, `unexpected` (meldet `missing-result`, wenn ein erwarteter Ergebnis-Hash kein Ist-Ergebnis hat) |

Unterstützt JSON-Arrays, `{ events }`, Einzelevent-Objekte oder JSONL; fehlerhafte Einträge werden gezählt und übersprungen; Hashes nutzen sortiertes kanonisches JSON + SHA-256.

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-run-replay
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## Schnellstart und Konfiguration

1. **Plan erstellen**: Legen Sie den Basis-Trace unter `.dsh-run-replay/trace.jsonl` ab (oder übergeben Sie `tracePath`/`events`) und rufen Sie `replay_plan` auf.
2. **Ist-Lauf vergleichen**: Führen Sie die Tools selbst aus, speichern Sie `.dsh-run-replay/actual.json` (oder übergeben Sie `actualPath`/`actual`) und starten Sie `replay_diff`.

Standard-Zustandsdateien: `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json`, `.dsh-run-replay/actual.json`.

## Grenzen, Sicherheit und Dokumentation

- **Führt keine Tools erneut aus**: Erstellt und prüft nur Pläne; die Ausführung liegt beim Aufrufer. Erfasst keine Umgebungsvariablen und beweist keine Netzwerk-/DB-Idempotenz.
- **Grenzen des Struktur-Hashes**: Speichert nur Argument-Zusammenfassungen statt vollständiger Argumente und unterscheidet JSON-Typen (`1` vs. `"1"`).
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
