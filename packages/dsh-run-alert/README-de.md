# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Nur-lesende Zeitpunkt-Auswertung von Laufzeit-Metrik-Alerts und Regelprüfung für DSH. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.2`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Nach einem Batch-Lauf oder CI-Check lässt sich schnell prüfen, ob Fehlerrate, Kosten, Laufzeit oder Token-Verbrauch Schwellenwerte überschreiten—ganz ohne eigene Monitoring-Infrastruktur. `dsh-run-alert` liest `.dsh-alert/rules.json` schreibgeschützt, wertet Fenster-Durchschnitte zu einem einzelnen Zeitpunkt aus und trennt ausgelöste, nicht ausgelöste (mit Begründung) und ungültige Regeln sauber.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `alert_check` | Prüft Regeln gegen einen Metrik-Snapshot | Akzeptiert `metrics` (Skalare, Arrays, `{ values }` oder `{ samples }`) sowie optionalen Regelpfad; liefert `triggered`, `untriggered` mit Begründungen, übersprungene `invalid`-Regeln (nicht fatal) und `summary` |
| `alert_rules` | Listet oder validiert die Regeldatei | Akzeptiert `action: "list"` oder `"validate"`; liefert Regeln oder Prüfbefunde |

Unterstützte Regelfelder: `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), endlicher `threshold` und positive Ganzzahl `window` (Standard `1`, mittelt die letzten `window` numerischen Stichproben; Skalare haben stets `samples: 1`). Ungültige Regeln werden mit Grund übersprungen, ohne die Auswertung abzubrechen.

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-run-alert
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## Schnellstart und Konfiguration

1. **Regeln prüfen**: Legen Sie `.dsh-alert/rules.json` an und rufen Sie `alert_rules` (`action: "validate"` oder `"list"`) auf.
2. **Metriken auswerten**: Rufen Sie `alert_check` mit Ihrem `metrics`-Snapshot auf und prüfen Sie `triggered`, `untriggered`, `invalid` und `summary`.

Liest `.dsh-alert/rules.json` nur lesend (wirft bei fehlender/ungültiger Datei einen Fehler mit aufgelöstem Pfad) und schreibt nichts auf die Festplatte.

## Grenzen, Sicherheit und Dokumentation

- **Nur Einzelzeitpunkt-Auswertung**: Keine Historie, kein Cooldown, keine Deduplizierung, keine Hysterese und keine Max-/Perzentil-Regeln.
- **Keine externen Benachrichtigungen**: Versendet weder Slack-, E-Mail- noch Webhook-Meldungen, sondern liefert strukturierte Ergebnisse zurück.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
