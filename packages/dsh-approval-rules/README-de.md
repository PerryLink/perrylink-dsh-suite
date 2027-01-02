# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deklarative Freigaberegeln für DeepSeek Harness.** Bewertet Tool-Aufrufe anhand von `.dsh-approval/rules.json` nach Priorität **deny > ask > allow** (Standard `ask`). Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-approval-rules
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Freigaberegel im Gespräch prüfen:

> Nutze `approval_evaluate` für Tool `wire_transfer`, Risiko `high` und Betrag `25000`, und zeige alle passenden Regeln an.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `approval_evaluate` | Freigabeentscheidung auswerten | Akzeptiert `{ tool, risk, amount }`; liefert Entscheidung (`deny > ask > allow`) und Trefferregeln |
| `approval_rules` | Aktive Freigaberegeln anzeigen | Liest und listet alle Regeln aus `.dsh-approval/rules.json` |

## Regelsemantik und Grenzen

- **Priorität & Standard**: striktes `deny > ask > allow` bei Mehrfachtreffern; Standard `ask`, wenn nichts passt oder `.dsh-approval/rules.json` fehlt.
- **Filter (logisches UND)**: unterstützt `tool` (verankertes Glob `*` / `?`), `risk` (Mindestrisiko) und `amountOver` (exklusive Untergrenze).
- **Hinweis**: rein **beratende** Entscheidungs-Engine — liest `.dsh-approval/rules.json` nur lesend und erzwingt keine Host-Sperren.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, nur lesend, kein Netzwerk, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
