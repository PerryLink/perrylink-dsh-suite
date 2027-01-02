# dsh-mcp-tool-policy

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH consultatif en lecture seule pour évaluer et valider les politiques d'outils MCP dans `.dsh-mcp/policy.json` (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un fournisseur de proxy MCP.

## Fonctionnalités

`dsh-mcp-tool-policy` lit uniquement `.dsh-mcp/policy.json` (aucun état écrit) et expose deux outils :

- `mcp_policy_check` : évalue `{ server, tool }` et renvoie l'action gagnante (`allow`/`ask`/`deny`), les identifiants de règles correspondantes, la raison, la valeur par défaut et si elle a été utilisée. Prend en charge `server` exact ou `*`, `tool` exact ou omis/`*`, correspondance insensible à la casse et priorité **deny > ask > allow** (puis ordre de déclaration) ; fichier absent → politique vide avec `ask`, JSON invalide → erreur, actions invalides → échec fermé lors de la normalisation.
- `mcp_policy_rules` : `mode: "list"` (par défaut) retourne les règles normalisées et les compteurs ; `mode: "validate"` retourne `valid`, `errors` et `warnings`.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-mcp-tool-policy
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-mcp-tool-policy
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`

## Démarrage rapide

1. Définissez vos règles dans `.dsh-mcp/policy.json`.
2. Vérifiez-les avec `mcp_policy_rules` (`validate` / `list`).
3. Évaluez `{ server, tool }` avec `mcp_policy_check`.

## Limites

- Outil consultatif de décision uniquement ; pas un proxy MCP ni une couche d'application.
- Aucune signature, détection d'altération, interface graphique ni rechargement à chaud.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
