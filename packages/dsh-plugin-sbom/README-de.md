# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH-Plugin zur deterministischen, dateibasierten SBOM-Erzeugung und SHA-256-Prüfung für Plugin-Verzeichnisse (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder Signaturplattformen verbunden.

## Funktionsumfang

`dsh-plugin-sbom` nutzt keinen fest kodierten Zustandspfad (`outPath` frei wählbar) und registriert zwei Werkzeuge:

- `sbom_generate`: hasht alle regulären Dateien in `pluginDir` (ohne `node_modules`, `.git`, `.hg`, `.svn` und Symlinks), liefert ein deterministisches `DSH-Plugin-SBOM` ohne Zeitstempel (`rootHash` und sortierte `components`) und schreibt optional nach `outPath`.
- `sbom_verify`: vergleicht `pluginDir` mit Inline-`sbom` oder `sbomPath` und meldet `missing`, `changed`, `extra` und `verified` (ignoriert die SBOM-Datei selbst, falls sie in `pluginDir` liegt).

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Mit `sbom_generate` eine dateibasierte SBOM für ein Plugin-Verzeichnis erstellen.
2. Mit `sbom_verify` fehlende, geänderte oder zusätzliche Dateien erkennen.

## Grenzen

- Unsignierte, rein dateibasierte SBOM; löst keine Abhängigkeitsinhalte auf und führt keinen Schwachstellen-Scan durch.
- `sbom_verify` prüft nur Dateinamen und SHA-256 (erkennt versehentliche Drift, keinen gezielten Angreifer); keine Signatur, PKI, Transparenz-Log oder UI.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
