# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin zur Extraktion von Vertragspflichten und lokalem Fristenregister für DeepSeek Harness.** Extrahiert Klauseln mit Pflichten oder Fristen, ordnet die zuständige Partei zu, normalisiert Daten zu `dueAt` und verwaltet Fälligkeiten in einem lokalen JSON-Register. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Beispiel im Chat:

> Extrahiere Pflichten aus `./contracts/vendor.txt` mit `obligation_extract` und verwalte Fälligkeiten der nächsten 14 Tage mit `obligation_ledger` (`add` / `due`).

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `obligation_extract` | Schreibgeschützte Klausel- und Fristenextraktion | Eingabe `text` oder `textPath`; liefert `party`, `obligation`, `deadline`, `clause` und `line` (1-basiert) |
| `obligation_ledger` | Verwaltet lokales JSON-Register und Fälligkeiten | Eingaben `action` (`add`/`list`/`due`), optional `ledgerPath`; `add` dedupliziert; `due` liefert offene Posten innerhalb von `days` (Standard `14`, inkl. überfälliger) sortiert nach `daysLeft` |

## Regeln, Zustand und Grenzen

- **Extraktion & Register**: Erkennt chinesische/englische Pflichtformulierungen sowie relative/absolute Daten; Standarddatei `.dsh-contract/ledger.json` (beim ersten `add` angelegt, via `ledgerPath` überschreibbar).
- **Heuristik-Grenzen**: Regex-Erkennung kann umschriebene Pflichten übersehen; Zuordnung nutzt die erstgenannte Partei, Werktage werden als Kalendertage gezählt.
- **Geltungsbereich**: `due` filtert nur beim Lesen (keine Erinnerungen). Kein PDF/DOCX/OCR, keine Signaturprüfung und **keine** Rechtsberatung.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
