# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Plugin für heuristische Risikobewertung und Wartungsplanung auf Basis von Anlagen-Snapshots. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.3`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Instandhaltungsteams müssen oft verteilte Anlagenkennzahlen—Betriebsstunden, Zyklen, Temperatur, Vibration und Tage seit der letzten Wartung—schnell priorisieren. `dsh-predictive-maintenance` wandelt Einzel- oder Flotten-Snapshots vollständig offline in nachvollziehbare heuristische Risikowerte von 0 bis 100, Risikostufen und zeitraumbezogene Wartungspläne um.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `maintenance_score` | Bewertet den Risiko-Snapshot einer einzelnen Anlage | Akzeptiert `asset` oder `assetPath` sowie optionale `thresholds`; liefert `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing` und `summary` |
| `maintenance_plan` | Erstellt einen Wartungsplan innerhalb des Planungshorizonts für mehrere Anlagen | Akzeptiert `assets` oder `assetsPath` sowie optionales `horizonDays` (Standard `30`); liefert fällige `items`, `warnings` und `summary`-Zähler inkl. `deferred` und `incomplete` |

Standard-Metriken und Gewichte (fehlende Werte erhöhen das Risiko nicht und zählen zu `incomplete`): `runtimeHours` (Gewicht 25, Warnung 6000 / Kritisch 9000), `cycles` (Gewicht 20, 400000 / 600000), `temperatureC` (Gewicht 15, 70 / 90), `vibrationMm` (Gewicht 25, 3.5 / 6), `lastServiceDays` (Gewicht 15, 120 / 180). Stufen: `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70). Fälligkeitsklassen: sofort (0T, ≥70), dringend (7T, ≥45), geplant (30T, ≥20), beobachten (90T, >0), nur Monitoring (0).

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## Schnellstart und Konfiguration

1. **Einzelanlage bewerten**: Rufen Sie `maintenance_score` mit `asset` (oder `assetPath`) auf und überschreiben Sie bei Bedarf `thresholds`.
2. **Flottenplan erstellen**: Rufen Sie `maintenance_plan` mit `assets` (oder `assetsPath`) und `horizonDays` (Standard `30`) auf, um `items`, `warnings` und `deferred` zu prüfen.

Es ist keine globale Konfigurationsdatei nötig und es wird kein Zustand auf die Festplatte geschrieben.

## Grenzen, Sicherheit und Dokumentation

- **Reine Schwellenwert-Heuristik**: Kein trainiertes ML-Modell; keine Zeitreihenanalyse, keine RUL-Restlebensdauerprognose und kein Ersatz für OEM-Sicherheitsgrenzwerte.
- **Offline und zustandslos**: Keine Verbindung zu Sensoren, Historians, PLC, SCADA, MES oder Netzwerk und keine persistente Datenspeicherung.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
