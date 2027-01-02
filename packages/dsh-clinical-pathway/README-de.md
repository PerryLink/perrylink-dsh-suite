# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin zur Prüfung klinischer Behandlungspfade für DeepSeek Harness.** Vergleicht einen Standardpfad mit Ist-Daten auf Vollständigkeit, Schrittfolge und Tagesabweichungen samt Platzhaltern für fehlende Abweichungsgründe. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Beispiel im Chat:

> Prüfe `./data/pathway.json` gegen `./data/actual.json` mit `pathway_check` und berechne Tagesabweichungen mit `pathway_variance`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `pathway_check` | Prüft Vollständigkeit, fehlende Schritte und Reihenfolge | Eingaben `pathway`/`pathwayPath` und `actual`/`actualPath`; liefert erledigte, fehlende, optionale, unerwartete Schritte, `orderIssues`, Verzögerungen, Quote und `ok` |
| `pathway_variance` | Berechnet Tagesabweichungen und Grund-Platzhalter | Eingaben `pathway`/`pathwayPath`, `actual`/`actualPath`, optional `toleranceDays` (`0`); liefert `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays` und `totalDelayDays` |

## Regeln und Grenzen

- **Prüflogik**: `pathway_check` setzt `ok: false` bei fehlenden Pflichtschritten, Reihenfolgefehlern oder unbekannter `stepId`; reine Verspätung setzt `ok` nicht auf `false`.
- **Abweichung & Gründe**: `pathway_variance` startet bei Tag 0; fehlende Gründe erhalten `reasonPlaceholder: "<variance reason not recorded>"` und erhöhen `unexplained`, getrennt nach `totalDeviationDays` (mit Vorzeichen) und `totalDelayDays` (positiv).
- **Geltungsbereich**: Nur administrative Dokumentationsprüfung — **kein** klinisches Urteil und keine medizinische Beratung. Keine verzweigten Pfade oder Schichtkalender.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, zustandslos, schreibgeschützt, kein Netzwerkzugriff; deklariert nur `tools:register`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
