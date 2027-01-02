# dsh-sandbox-attest

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Sandbox-Konfigurationsattestierung mit kanonischem JSON, SHA-256-Digests, Umgebungs-Hashing und Drift-Erkennung. Drittanbieter-Plugin der PerryLink-Community; nicht mit dem offiziellen DSH-Projekt verbunden.

- **Version**: `0.1.3`
- **Kompatibilität**: DSH `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Berechtigungen**: `tools:register`, `fs:read`, `fs:write`
- **Lizenz**: Apache-2.0

## Warum dieses Plugin

Bei Audits von Agent-Sandboxes über mehrere Umgebungen braucht es deterministische Snapshots der deklarierten Richtlinien und eine Drift-Prüfung ohne Klartext-Umgebungsvariablen. `dsh-sandbox-attest` normalisiert Konfigurationen, berechnet kanonische SHA-256-Digests und vergleicht sechs Top-Level-Felder.

## Funktionen und Werkzeuge

| Werkzeug | Zweck | Zentrale Ein- und Ausgaben |
| --- | --- | --- |
| `sandbox_attest` | Erstellt eine normalisierte Attestierung samt SHA-256-Digest | Akzeptiert Inline-`config` oder `configPath` und optionales `outPath`; liefert `attestation`, kanonisches JSON, SHA-256-`hash` und Warnungen; schreibt `{ attestation, canonical, hash }` bei Angabe von `outPath` |
| `sandbox_drift` | Vergleicht Basis- und aktuellen Snapshot auf Abweichungen | Akzeptiert `baseline`/`baselinePath` und `current`/`currentPath` (Roh-Attestierung oder Umschlag); liefert geänderte Felder (`sandboxMode`, `network`, `filesystem`, `allowedTools`, `deniedTools`, `envHash`), Vorher/Nachher-Werte und Gültigkeit |

Normalisierung: `network` und `filesystem` akzeptieren Kurzformen und normalisieren auf `mode` + sortierte Listen; `allowedTools` und `deniedTools` werden dedupliziert und sortiert; `envHash` ist `sha256(kanonisches JSON von config.env)`, ohne rohes `env` zu speichern.

## Installation und Einrichtung

```bash
dsh plugin --profile <name> add dsh-sandbox-attest
```

Oder aus dem lokalen Monorepo-Verzeichnis installieren:

```bash
dsh plugin --profile <name> add ./packages/dsh-sandbox-attest
```

## Schnellstart und Konfiguration

1. **Basis-Attestierung erzeugen**: Rufen Sie `sandbox_attest` mit `config` (oder `configPath`) und optionalem `outPath` (z. B. `.dsh-sandbox-attest/attestation.json`) auf.
2. **Drift prüfen**: Vergleichen Sie Basis und Ist-Stand über `sandbox_drift`.

Kein fest verdrahteter Pfad; Dateien werden nur bei angegebenem `outPath` geschrieben.

## Grenzen, Sicherheit und Dokumentation

- **Reine Dokumentation, keine Durchsetzung**: Startet, prüft oder verändert keine laufende Sandbox und liest nicht die echte Prozessumgebung; ein falscher Snapshot erzeugt dennoch eine formal gültige Attestierung.
- **Vergleichs- und Vertrauensgrenzen**: Vergleicht nur sechs Top-Level-Felder (kein verschachtelter Key-by-Key-Diff) und enthält weder digitale Signatur, PKI noch manipulationssicheren Speicher.
- **Weitere Dokumentation**: Siehe [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
