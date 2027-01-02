# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lokales Modell-Kostenrouting- und Buchhaltungs-Plugin für DeepSeek Harness.** Wählt anhand einer Preis-/Qualitätsrichtlinie und des Restbudgets das passende Modell und protokolliert geschätzte Ausgaben in JSONL. Ruft nie Modelle auf, liest keine Zugangsdaten und ändert keine Profile. Unabhängiges Community-Plugin; **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-cost-router
# Oder aus einem lokalen Verzeichnis installieren
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Beispiel im Chat:

> Wähle mit `route_model` bei `complexity: "high"` und Restbudget ein Modell und protokolliere die Kosten mit `cost_record`.

Deinstallieren:

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Registrierte Tools

| Tool | Zweck | Wichtige Eingaben / Ausgaben |
| --- | --- | --- |
| `route_model` | Modellauswahl nach Qualität und Restbudget | Eingaben `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 oder 1–5), `budgetLeft`, optional `policyPath`; liefert `model`, `estimatedCost`, `reason` und `alternatives` |
| `cost_record` | Berechnet geschätzte Kosten und hängt JSONL-Eintrag an | Eingaben `model`, `tokensIn`, `tokensOut`, optional `recordsPath`/`policyPath`; Preis je 1.000 Tokens (unbekannte Modelle mit `0` als unpriced) |

## Richtlinie, Zustand und Grenzen

- **Routing-Reihenfolge**: Günstigstes Modell mit erreichter Qualität im Budget → sonst bestes bezahlbares Modell → sonst günstigstes Modell mit Überschreitungsgrund; leere Liste liefert `default` mit Kosten `0`.
- **Zustandsdateien**: `.dsh-cost/policy.json` (fehlend = leere Richtlinie) und `.dsh-cost/records.jsonl` (Append-only), pro Aufruf überschreibbar. Keine Währungsumrechnung.
- **Geltungsbereich**: Preise/Qualitäten sind lokale Heuristiken, keine Live-Tarife. Keine Budgetdurchsetzung beim Anbieter, kein Abfangen anderer Aufrufe und kein automatischer Abzug historischer Kosten von `budgetLeft`.

## Kompatibilität und Sicherheit

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (getestet auf `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Rechte**: Host-only, kein Netzwerkzugriff; deklariert `tools:register`, `fs:read` und `fs:write`.
- **Weitere Doku**: Siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
