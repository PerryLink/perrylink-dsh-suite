# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Lokaler Zitationsnetzwerk-Builder und Lückenprüfer für DeepSeek Harness.** Erstellt Zitationsgraphen mit Ein-/Ausgangsgraden und ungerichteten Zusammenhangskomponenten und erkennt fehlende `required`-Quellen, offene Verweise, isolierte Werke, undatierte Einträge und Jahreslücken. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-citation-graph
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

Lokale Literaturliste prüfen:

> Führe `citation_graph` auf `.dsh-citation-graph/refs.json` aus und liste mit `citation_gaps` offene Verweise, isolierte Werke und Jahreslücken auf.

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `citation_graph` | Lokales Zitationsnetzwerk aufbauen | Liefert Knoten, Kanten, In-/Out-Grade, Zusammenhangskomponenten und fehlende IDs |
| `citation_gaps` | Literatur- und Zitationslücken finden | Erkennt fehlende `required`-Werke, offene Verweise, isolierte/undatierte Einträge und Jahreslücken |

## Datendatei und Grenzen

- **Lokaler Bestand**: liest standardmäßig `.dsh-citation-graph/refs.json`.
- **Deterministische Offline-Analyse**: reproduzierbare lokale Graphen- und Mengenprüfungen.
- **Hinweis**: kein Online-Abruf von DOI / arXiv / Crossref / OpenAlex, keine Deduplizierung und kein PageRank.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, kein Netzwerk, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
