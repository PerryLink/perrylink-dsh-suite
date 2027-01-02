# dsh-tax-reconcile

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Schreibgeschütztes Plugin für den Drei-Wege-Steuerabgleich in DSH (DeepSeek Shell), das Rechnungen, Steuererklärungen und Hauptbuch anhand der Rechnungsnummer (`no`) abgleicht, um fehlende Einträge sowie Betrags- und Steuerdifferenzen aufzudecken.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Drei-Wege-Abgleich (`tax_reconcile`)**: Akzeptiert Inline-Arrays (`invoices`, `filings`, `ledger`) oder Dateipfade (`invoicesPath`, `filingsPath`, `ledgerPath`) und gibt `format: "json" | "csv"` aus.
- **Abweichungsbericht**: Liest `{ no, date, amount, tax }`, gleicht per `no` gegen die Rechnungsmenge ab und liefert `matched`, `missingInFiling`, `missingInLedger`, `amountDiffs` sowie `taxDiffs` (vorzeichenbehaftete Differenzen, Standardtoleranz `0.01`).
- **Verwaiste Einträge und Datenqualität**: Zählt `orphanFilings`, `orphanLedger`, ungültige Datensätze und doppelte Rechnungsnummern.

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-tax-reconcile
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-tax-reconcile
```

Berechtigungen: `tools:register`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "tax_reconcile",
  "arguments": {
    "invoicesPath": ".dsh-tax/invoices.json",
    "filingsPath": ".dsh-tax/filings.json",
    "ledgerPath": ".dsh-tax/ledger.json",
    "format": "json"
  }
}
```

Alternativ lassen sich Inline-Arrays direkt übergeben oder Tabellen mit `format: "csv"` erzeugen.

## Eingaben und Grenzen

- **Schreibgeschützte Standardpfade**: Liest `.dsh-tax/invoices.json`, `.dsh-tax/filings.json` und `.dsh-tax/ledger.json` (reines Array oder Objekt mit passendem Schlüssel/`records`; fehlende Dateien gelten als leere Arrays) und schreibt nichts auf die Festplatte.
- **Grenzen**: Abgleich ausschließlich über `no` (`date` wird durchgereicht, nicht verglichen); verwaiste Einträge werden nur gezählt; Duplikate behalten den ersten Eintrag; reine Zahlenwerte ohne Währungsumrechnung, Rundungsregeln, Steuersatzberechnung oder PDF/Office-Import; Prüfhilfe, keine Steuerberatung.

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0
