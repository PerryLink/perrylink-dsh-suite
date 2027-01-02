# dsh-compliance-evidence

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Compliance-Nachweis-Plugin für DeepSeek Harness.** Scannt lokale `*.jsonl`-Auditlogs, ordnet sie SOC-2-, ISO-27001- und MLPS-Kontrollen zu und erstellt SHA-256-gehashte Nachweispakete samt Lückenbericht. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-compliance-evidence
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-compliance-evidence
```

Beispiel im Chat:

> Erstelle mit `evidence_collect` aus `./audit-logs` ein SHA-256-Nachweispaket und prüfe fehlende Kontrollen mit `evidence_gaps`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-compliance-evidence
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `evidence_collect` | Scannt `*.jsonl` zu einem gehashten Nachweispaket | Eingaben `evidenceDir`, optional `controlsPath`/`outputPath`; ordnet `type`/`action`/`evidenceType`/`types` 8 Beispielkontrollen (SOC 2 / ISO 27001 / MLPS) zu; liefert `items` mit SHA-256, Paket-`sha256`, Zähler, `gaps` und `markdown` |
| `evidence_gaps` | Zeigt Kontroll-Abdeckungslücken | Eingaben `evidencePath` und optional `controlsPath`; liefert abgedeckte, teilweise und fehlende Kontrollen |

## Regeln, Zustand und Grenzen

- **Kontrollen & Schreibzugriff**: Empfohlener Pfad für eigene Kontrollen: `.dsh-compliance-evidence/controls.json`. Ohne `outputPath` werden keine Dateien geschrieben.
- **Beispielkontrollen**: Enthält 8 Startkontrollen, die alle `evidenceTypes` verlangen; für echte Audits durch eigene Kontrollmatrix ersetzen.
- **Geltungsbereich**: Nur lokale Nachweis-Aufbereitung — **keine** Zertifizierung oder Prüfurteil; keine digitale Signatur, TSA oder Aufbewahrungs-Durchsetzung.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
