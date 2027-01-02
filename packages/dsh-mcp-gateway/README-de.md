# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Beratendes lokales DSH-Plugin für MCP-Server-Register, Vorabprüfung (`allow`/`deny`/`ask`) und JSONL-Audit-Log (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder MCP-Proxy-Anbietern verbunden.

## Funktionsumfang

`dsh-mcp-gateway` verwaltet `.dsh-mcp/registry.json` und `.dsh-mcp/audit.jsonl` über zwei Werkzeuge:

- `mcp_registry`: `action: "list"` liest das Register; `action: "add"` fügt einen Server mit `transport` (`stdio`/`http`), Verbindungsdaten, `tools`, `allow`/`deny`-Glob-Mustern (`*`) und `risk`-Stufe hinzu oder ersetzt ihn.
- `mcp_check`: prüft `{ server, tool }`, schreibt die Entscheidung in `.dsh-mcp/audit.jsonl` und liefert `action` (`allow | deny | ask`), `matched`, `reason` und `risk`. Rangfolge: (1) explizites `deny` blockiert; (2) explizites `allow` erlaubt auch bei hohem Risiko; (3) leeres `tools` → `ask`; (4) Tool nicht in `tools` → `deny`; (5) `low` → `allow`, `medium`/`high`/`critical` → `ask`.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. MCP-Server mit `mcp_registry` (`action: "add"`) registrieren.
2. `{ server, tool }` mit `mcp_check` vorab prüfen und in `.dsh-mcp/audit.jsonl` protokollieren.

## Grenzen

- Reine beratende Vorabprüfung, kein MCP-Proxy; fängt keinen Traffic ab und startet oder leitet keine Server weiter.
- Unsigniertes lokales JSONL-Audit; kein OAuth, kein Secret-Speicher, kein Remote-Sync; Risikostufen stammen vom Betreiber.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
