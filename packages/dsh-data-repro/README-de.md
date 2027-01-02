# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin für hash-fixierte Daten- und Code-Reproduzierbarkeitsmanifeste für DeepSeek Harness.** Fixiert Analyse-Eingaben mit SHA-256 je Datei, Umgebungsdaten und Befehlen in einem Manifest und meldet Abweichungen: fehlende, geänderte oder zusätzliche Dateien. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-data-repro
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

Beispiel im Chat:

> Erzeuge mit `repro_pack` ein SHA-256-Manifest für `./analysis` und prüfe vor der Veröffentlichung mit `repro_check` auf fehlende, geänderte oder zusätzliche Dateien.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `repro_pack` | Erstellt SHA-256-Manifest für Verzeichnis oder Dateiliste | Eingaben `dir` (oder `files`), optionaler Pfad/Bericht; schreibt `{ files, env, commands }` mit SHA-256 je Datei und optionalem Markdown-Bericht |
| `repro_check` | Vergleicht Manifest mit aktuellem Verzeichnis | Eingabe `manifestPath` oder Inline-`manifest`; liefert `missing`, `changed`, `extra` und striktes `ok` |

## Manifest, Zustand und Grenzen

- **Pfadregeln**: Relative, sortierte `/`-Pfade; überspringt `.git`, `node_modules` und `.dsh-*`, stoppt bei `maxFiles` (`5000`) mit `truncated`.
- **Zustandsdatei**: Standard `.dsh-repro/manifest.json` (per Parameter überschreibbar).
- **Geltungsbereich**: Nur Eingabe-Integritätsprüfung — **kein** vollständiger Reproduzierbarkeitsbeweis; erfasst keine OS-Pakete, Container, DB-Snapshots oder Seeds und führt keine Befehle aus; `extra` ist strikt.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
