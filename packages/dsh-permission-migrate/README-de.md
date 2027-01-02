# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Nur-lesendes DSH-Plugin zur statischen Übersetzung und Prüfung von Claude-Code-`allow`/`deny`/`ask`-Regeln in DSH-Objekte (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder Anthropic / Claude Code verbunden.

## Funktionsumfang

`dsh-permission-migrate` schreibt keinen Zustand, ändert keine Profile und registriert zwei Werkzeuge:

- `permission_migrate`: übersetzt Inline-`settings` oder `settingsPath` in `{ action, tool, pattern, raw }` samt Zählern je Aktion, Warnungen und `format: "json" | "yaml"`. Behält `:*` unverändert bei und ordnet bloße Toolnamen `pattern: "*"` zu.
- `permission_validate`: prüft `rules`, `rulesPath` oder Einstellungen auf Fehler (unbekannte Aktion, leere Felder, Nicht-Objekt, widersprüchliche Aktionen für dasselbe `tool(pattern)`) sowie Warnungen (fehlendes `raw`, identische Duplikate).

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`

## Schnellstart

1. Claude-Code-Regeln mit `permission_migrate` als JSON oder YAML ausgeben.
2. Mit `permission_validate` auf leere Felder, Duplikate und Konflikte prüfen und manuell übernehmen.

## Grenzen

- Reiner statischer Syntaxübersetzer, keine Durchsetzungsschicht; wendet keine Regeln an und ändert keine Profile.
- Prüft nicht, ob Ziel-Tools existieren, und migriert keine Hooks, Sandbox-, Env-, Modell- oder MCP-Einstellungen; Konflikterkennung gilt nur für identische `tool(pattern)`-Paare.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
