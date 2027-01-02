# dsh-mcp-broker

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Lokales beratendes DSH-Plugin für MCP-Leases zum Ausstellen, Widerrufen und Auflisten zeitlich begrenzter Freigaben (Version `0.1.3`).

> Unabhängiges Drittanbieter-Plugin (gepflegt von `perrylink`). Nicht mit dem DSH-Kernprojekt oder Secret-Manager-Anbietern verbunden.

## Funktionsumfang

`dsh-mcp-broker` pflegt ein lokales Register in `.dsh-mcp/leases.json` und registriert drei Werkzeuge (zusätzlich wird `validateLease(broker, { id, server?, scopes? })` aus `lib/logic.js` exportiert):

- `mcp_broker_issue`: hängt `{ server, scopes, ttlSeconds?, id? }` an; Standard-TTL `900s` (begrenzt auf `1–86400s`), dedupliziert Scopes und `*` deckt beliebige Scopes ab.
- `mcp_broker_revoke`: markiert ein Lease idempotent als `revoked`.
- `mcp_broker_list`: listet Leases mit effektivem Status `active | revoked | expired`, optionalen `server`/`status`-Filtern und Zählern; fehlendes/ungültiges `expiresAt` gilt als `expired`, unbekannter Status fällt fail-closed auf `revoked`.

## Installation und Voraussetzungen

```bash
dsh plugin --profile <name> add dsh-mcp-broker
```

Oder lokal aus dem Monorepo:

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-broker
```

- DSH: `>=0.3.0-rc.4 <0.5.0-0` (geprüft mit `0.4.0-rc.1`)
- Node.js: `^24.22.3 || >=26.13.1`
- Fähigkeiten: `tools:register`, `fs:read`, `fs:write`

## Schnellstart

1. Mit `mcp_broker_issue` ein lokales Lease mit Scopes und TTL ausstellen.
2. Mit `mcp_broker_list` aktive, abgelaufene und widerrufene Leases prüfen.
3. Mit `mcp_broker_revoke` idempotent widerrufen.

## Grenzen

- Rein beratendes lokales Lease-Register; keine Anbindung an Vault, 1Password oder Secret-Manager.
- Erzeugt oder speichert keine Zugangsdaten/Tokens und bietet weder Signaturen, Manipulationsschutz, zentralen Widerruf noch MCP-Traffic-Durchsetzung.

## Dokumentation und Lizenz

- [Detailreferenz](docs/DETAIL.md) · [Marktüberblick (EN)](docs/MARKET-en.md) · [Marktüberblick (ZH)](docs/MARKET-zh.md) · [Screenshot-Storyboard](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 ([LICENSE](LICENSE))
