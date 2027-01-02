# dsh-fraud

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Zustandsloser lokaler Heuristik-Scanner für Transaktionsanomalien in DSH mit 6 integrierten Detektoren und Regelvalidierung.

> **Hinweis zur Unabhängigkeit**: `dsh-fraud` ist ein eigenständig von PerryLink gepflegtes Community-Plugin ohne offizielle Zugehörigkeit oder Billigung durch das DSH-Projekt.

## Kernfunktionen

- **Heuristischer Scan (`fraud_scan`)**: Nimmt Inline-`txns` oder `txnsPath` sowie optionale `rules`/`rulesPath` entgegen und liefert `findings`, einen Triage-`score` (0–100), `summary` und die verwendete Regelquelle; Zeilen mit nicht-numerischem `amount` werden in `summary.skipped` gezählt.
- **6 integrierte Detektoren**: doppelte Rechnung (gleiche `invoiceId` oder gleicher Lieferant+Betrag+Datum), runder Betrag (Ganzzahl `>= roundMinAmount`), Wochenende/Feiertag (Sa./So. oder `holidays` `YYYY-MM-DD`), gesplittete Transaktion (`>= splitMinCount` Zahlungen innerhalb `splitWindowDays` jeweils `< splitThreshold`, Summe `>= splitThreshold`), Lieferant=Mitarbeiter (normalisierter alphanumerischer Abgleich) und Schwellenwertüberschreitung (`abs(amount) > overThreshold`, `0` deaktiviert).
- **Regelprüfung (`fraud_rules`)**: `action: "list"` (Standard) zeigt wirksame Regeln; `action: "validate"` prüft Regelobjekte auf `errors` und `warnings`.
- **Triage-Gewichtung**: `critical: 30`, `high: 15`, `medium: 8`, `low: 3`, `info: 0`, gedeckelt bei `100` (Priorisierungshilfe, keine Wahrscheinlichkeit).

## Installation

```bash
dsh plugin --profile <name> add dsh-fraud
```

Aus dem lokalen Monorepo-Pfad:

```bash
dsh plugin --profile <name> add ./packages/dsh-fraud
```

## Werkzeuge und Regelquelle

- **`fraud_scan`**: Schreibt keinen Zustand; liest `.dsh-fraud/rules.json`, falls vorhanden, ansonsten integrierte Standardregeln.
- **`fraud_rules`**: Listet wirksame Regeln auf oder validiert benutzerdefinierte Regeln.

## Voraussetzungen und Berechtigungen

- **DSH**: `>=0.3.0-rc.4 <0.5.0-0` (getestet mit `0.4.0-rc.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketversion**: `0.1.3`
- **Berechtigungen**: `tools:register`

## Grenzen und Lizenz

Ausschließlich Heuristiken: Treffer stellen keinen Betrugsbeweis dar und dürfen niemals alleinige Grundlage für Zahlungssperren, disziplinarische oder rechtliche Schritte sein. Lizenz: Apache-2.0.
