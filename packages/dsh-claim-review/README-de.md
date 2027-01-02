# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deterministische Vorprüf-Checkliste für Medizin- und Versicherungsansprüche für DeepSeek Harness.** Prüft Pflichtunterlagen, zulässige Anspruchstypen, Betragsgrenzen, Datumslogik und Diagnoseabgleich samt Stapelauswertung. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-claim-review
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Anspruch im Gespräch vorprüfen:

> Prüfe `./claims/claim-001.json` mit `claim_check` auf Pflichtunterlagen, Betragsgrenzen und Diagnosen und erstelle per `claim_summary` die Stapelübersicht.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `claim_check` | Einzelnen Anspruch vorprüfen | Akzeptiert `claim` / `claimPath` und optional `rules` / `rulesPath`; setzt `ok: false` bei `critical` / `high` / `medium` |
| `claim_summary` | Stapel von Ansprüchen zusammenfassen | Akzeptiert `claims` / `claimsPath`; liefert Erfolgsquote, Schweregrade und Befundsummen |

## Regeln und Grenzen

- **Konfigurierbare Regeln**: unterstützt `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` und `maxSubmissionLagDays`.
- **Schweregrad-Gate**: meldet `ok: false`, sobald ein `critical`-, `high`- oder `medium`-Befund vorliegt.
- **Hinweis**: nur deterministische **Vorprüf-Checkliste** — **keine** Leistungsentscheidung oder medizinische Begutachtung; für Dubletten oder manipulierte Fälle `dsh-fraud` nutzen.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, zustandslos lesend, kein Netzwerk, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
