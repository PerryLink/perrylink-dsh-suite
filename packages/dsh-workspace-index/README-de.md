# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Leichtgewichtiges lokales Teilstring-Index-Plugin für DSH (DeepSeek Shell), das aus vom Aufrufer gelieferten Dateieinträgen einen abfragbaren JSON-Index erstellt und nach Text, Tag und Dateiendung filtert.

> **Unabhängigkeitshinweis**: Unabhängiges Community-Projekt von PerryLink, nicht verbunden mit DeepSeek oder dem offiziellen DSH-Team.

## Kernfunktionen

- **Index erstellen (`index_build`)**: Verarbeitet Inline-`files` oder `filesPath` mit `{ path, size?, tags?, text? }` (`size` entspricht standardmäßig der UTF-8-Bytelänge von `text`, doppelte Pfade behalten den letzten Eintrag, Pfade werden relativ zu `root` gespeichert) und schreibt nach `.dsh-workspace-index/index.json` oder `indexPath`.
- **Index abfragen (`index_query`)**: Filtert einen gespeicherten Index oder ein Inline-`index`-Objekt nach `{ text, tag, ext, limit }`.

## Installation und Konfiguration

```bash
dsh plugin --profile <name> add dsh-workspace-index
# Oder aus einem lokalen Monorepo-Klon
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Berechtigungen: `tools:register`, `fs:read`, `fs:write`. Kompatibilität: DSH `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Anwendungsbeispiele

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

Nach dem Erstellen lassen sich Treffer per `index_query` (z. B. `{ "text": "export", "ext": ".js", "limit": 20 }`) abrufen.

## Lokaler Speicher und Grenzen

- **Speicher**: Standardmäßig `.dsh-workspace-index/index.json`, überschreibbar über `indexPath`.
- **Grenzen**: Teilstring-Index und keine Volltext-Suchmaschine (kein Stemming, keine Tokenisierung, kein Ranking-Modell, keine Berechtigungsfilterung); indiziert ausschließlich vom Aufrufer gelieferten Text und durchläuft niemals das Dateisystem, liest keine Dateien, folgt keinen Symlinks, schließt keine Geheimnisse aus und überwacht keine Änderungen; bei Änderungen neu aufbauen (große Workspaces erzeugen große JSON-Dateien).

## Dokumentation und Lizenz

- Technische Details: `docs/DETAIL.md`
- Marktunterlagen: `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Lizenz: Apache-2.0
