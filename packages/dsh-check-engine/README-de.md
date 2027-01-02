# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Deklarative Regelpaket-Engine für DeepSeek Harness.** Prüft Textdokumente oder JSON-Objekte mit integrierten (`tender`, `ehs`) oder eigenen `*.json`-Regelpaketen und liefert strukturierte Befunde sowie optional SARIF 2.1.0. Unabhängiges Community-Plugin — **nicht mit DeepSeek verbunden**.

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-check-engine
# oder aus einem lokalen Checkout installieren
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Regelpaket im Gespräch ausführen:

> Liste mit `check_packs` verfügbare Pakete auf und prüfe den Angebotsentwurf mit `check_run` (`tender`, `format: "sarif"`).

Plugin entfernen:

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Registrierte Tools

| Tool | Zweck | Zentrale Eingabe / Ausgabe |
| --- | --- | --- |
| `check_run` | Regelpaket auf Text oder JSON anwenden | Akzeptiert `packId` / `packPath`, `text` / `data`, optional `format: "sarif"`; liefert Befunde oder SARIF 2.1.0 |
| `check_packs` | Integrierte und lokale Pakete auflisten | Listet `tender`, `ehs` sowie eigene `*.json`-Pakete |

## Regelmodi und Grenzen

- **Textregeln**: unterstützt `required`, `forbidden` und `extract`.
- **JSON-Feldregeln**: unterstützt `required`, `min`, `max`, `equals` und `pattern`.
- **Hinweis**: Ergebnisse sind nur **Hinweise für menschliche Prüfung** — kein Ersatz für Vergaberecht-, EHS- oder formelle Compliance-Freigaben.

## Kompatibilität und Sicherheitsgrenzen

- **Host & Laufzeit**: DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architektur & Fähigkeiten**: reines Host-only, zustandslos lesend, kein Netzwerk, deklariert nur `tools:register`.
- **Weitere Doku**: siehe [`docs/DETAIL.md`](docs/DETAIL.md) und [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Entwicklung und Lizenz

```bash
pnpm test
```

Lizenz: Apache-2.0. Siehe [`LICENSE`](LICENSE).
