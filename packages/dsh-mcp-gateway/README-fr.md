# dsh-mcp-gateway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultatif de registre local de serveurs MCP, contrôle préalable allow/deny/ask et journal d'audit JSONL (version `0.1.1`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un fournisseur de proxy MCP.

## Fonctionnalités

`dsh-mcp-gateway` gère `.dsh-mcp/registry.json` et `.dsh-mcp/audit.jsonl` via deux outils :

- `mcp_registry` : `action: "list"` lit le registre ; `action: "add"` ajoute ou remplace un serveur avec `transport` (`stdio`/`http`), paramètres de connexion, `tools` déclarés, motifs glob `allow`/`deny` avec `*` et niveau `risk`.
- `mcp_check` : évalue `{ server, tool }`, ajoute la décision dans `.dsh-mcp/audit.jsonl` et retourne `action` (`allow | deny | ask`), `matched`, `reason` et `risk`. Priorité : (1) `deny` explicite bloque ; (2) `allow` explicite autorise même en risque élevé ; (3) `tools` vide → `ask` ; (4) outil absent de `tools` → `deny` ; (5) risque `low` → `allow`, `medium`/`high`/`critical` → `ask`.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-mcp-gateway
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-gateway
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Déclarez un serveur MCP avec `mcp_registry` (`action: "add"`).
2. Exécutez `mcp_check` sur `{ server, tool }` pour obtenir la décision et l'enregistrer dans `.dsh-mcp/audit.jsonl`.

## Limites

- Contrôle préalable consultatif uniquement, pas un proxy MCP ; n'intercepte, ne lance ni ne relaie aucun trafic.
- Audit JSONL local non signé ; pas d'OAuth, de coffre de secrets ni de synchronisation distante ; niveaux de risque fournis par l'opérateur.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
