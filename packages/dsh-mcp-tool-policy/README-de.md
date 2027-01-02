# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Nur-lesendes, beratendes DSH-Plugin zur Auswertung und Validierung von MCP-Tool-Richtlinien in `.dsh-mcp/policy.json` (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder MCP-Proxy-Anbietern verbunden.

## Funktionsumfang

`dsh-mcp-tool-policy` liest ausschließlich `.dsh-mcp/policy.json` (schreibt keinen Zustand) und registriert zwei Werkzeuge:

- `mcp_policy_check`: prüft `{ server, tool }` und liefert die gewinnende Aktion (`allow`/`ask`/`deny`), passende Regel-IDs, Begründung, Standardaktion und ob der Standard griff. Unterstützt exaktes oder `*`-`server`, exaktes oder weggelassenes/`*`-`tool`, Groß-/Kleinschreibungs-unabhängigen Abgleich und Rangfolge **deny > ask > allow** (dann Deklarationsreihenfolge); fehlende Datei → leere Policy mit `ask`, fehlerhaftes JSON → Fehler, ungültige Aktionen fallen fail-closed zurück.
- `mcp_policy_rules`: `mode: "list"` (Standard) liefert normalisierte Regeln und Zähler; `mode: "validate"` liefert `valid`, `errors` und `warnings`.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`

## Schnellstart

1. Regeln in `.dsh-mcp/policy.json` anlegen.
2. Mit `mcp_policy_rules` (`validate` / `list`) prüfen und einsehen.
3. Mit `mcp_policy_check` Entscheidungen für `{ server, tool }` abfragen.

## Grenzen

- Beratendes Richtlinien-Werkzeug, kein MCP-Proxy und keine Durchsetzungsschicht.
- Keine Signaturen, Manipulationsprüfung, Oberfläche oder Live-Reload.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
