# dsh-permission-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH en lecture seule traduisant et validant statiquement les règles `allow`/`deny`/`ask` de Claude Code au format DSH (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par Anthropic / Claude Code.

## Fonctionnalités

`dsh-permission-migrate` n'écrit aucun état et ne modifie aucun profil, et expose deux outils :

- `permission_migrate` : convertit `settings` ou `settingsPath` en `{ action, tool, pattern, raw }` avec compteurs par action, avertissements et sortie `format: "json" | "yaml"`. Préserve `:*` et mappe les outils nus sur `pattern: "*"`.
- `permission_validate` : vérifie `rules`, `rulesPath` ou un fichier de paramètres, signalant les erreurs (action inconnue, champ vide, règle non-objet, actions contradictoires sur un même `tool(pattern)`) et avertissements (`raw` manquant, doublons identiques).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-permission-migrate
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-permission-migrate
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`

## Démarrage rapide

1. Convertissez vos permissions Claude Code en JSON/YAML via `permission_migrate`.
2. Contrôlez champs vides et conflits via `permission_validate` avant application manuelle.

## Limites

- Traducteur syntaxique statique uniquement, pas une couche d'application ; n'applique aucune règle et ne modifie aucun profil.
- Ne vérifie pas l'existence des outils et ne migre ni hooks, sandbox, variables d'environnement, modèle ni MCP ; la détection de conflits se limite aux paires `tool(pattern)` identiques.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
