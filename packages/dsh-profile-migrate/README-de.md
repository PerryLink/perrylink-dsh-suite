# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Normalisierter Export, Diff-gestützter Import und Strukturprüfung für DSH-Profildateien. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.3`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Das manuelle Kopieren von DSH-Profil-JSON-Dateien zwischen Rechnern oder Umgebungen überschreibt leicht festgelegte Plugin-Versionen oder lokale Einstellungen. `dsh-profile-migrate` normalisiert Profile in das Format `version: 1`, klassifiziert Unterschiede vor dem Schreiben und behält bei Versionskonflikten die aktuelle Version zur manuellen Prüfung bei.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `profile_export` | Normalisiert und prüft einen Profil-Snapshot | Akzeptiert `input` oder `inputPath` sowie optional `outPath`; liefert `{ version: 1, plugins: [...], settings: {} }` und schreibt optional `outPath` |
| `profile_import` | Vergleicht exportiertes und aktuelles Profil und führt optional zusammen | Akzeptiert `exported`/`exportPath` und `current`/`currentPath`; liefert `added`, `removed`, `changed`, `conflict`, `unchanged`; schreibt nur bei `dryRun: false` und angegebenem `currentPath` |
| `profile_check` | Validiert die Profilstruktur | Akzeptiert Objekt oder Dateipfad; liefert `{ path, message }`-Fehler |

Diff-Semantik: `changed` bedeutet gleicher Name und gleiche Version bei abweichendem `enabled` oder `config`; `conflict` bedeutet gleicher Name mit zwei unterschiedlichen bekannten Versionen (aktuelle Version bleibt bis zur manuellen Entscheidung erhalten).

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## Schnellstart und Konfiguration

1. **Prüfen und exportieren**: Führen Sie `profile_check` auf der Quelle aus und erstellen Sie mit `profile_export` (`inputPath`, `outPath`) einen normalisierten Snapshot.
2. **Testlauf vor dem Schreiben**: Vergleichen Sie mit `profile_import` (`exportPath`, `currentPath`), prüfen Sie `added`, `changed` und `conflict`, und setzen Sie erst danach `dryRun: false`.

Keine globale Konfigurationsdatei nötig; es werden nur explizit übergebene Pfade gelesen oder geschrieben.

## Grenzen, Sicherheit und Dokumentation

- **Nur explizite Dateipfade**: Kein Zugriff auf den aktiven DSH-Profilspeicher, kein Plugin-Download, keine automatische Auflösung von `settings`-Konflikten und kein Rollback nach dem Schreiben.
- **Konfliktschutz**: Bei Versionskonflikten bleibt stets die aktuelle Version erhalten.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
