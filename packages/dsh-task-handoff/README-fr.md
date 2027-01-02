# dsh-task-handoff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin local de passation structurée de tâches pour DSH (DeepSeek Shell) permettant de consigner objectifs, éléments terminés, tâches restantes, fichiers associés et décisions clés entre agents, sessions ou équipes en relais.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Créer une passation (`handoff_create`)** : Crée un enregistrement `{ id, task, from, to, context: { goal, done, pending, files, decisions }, createdAt, status: "pending" }` et l'ajoute au fichier local.
- **Accepter une passation (`handoff_accept`)** : Marque la passation acceptée avec `acceptedAt` et `acceptedBy` ; les appels répétés restent idempotents.
- **Lister et filtrer (`handoff_list`)** : Affiche les passations de la plus récente à la plus ancienne, filtrables par `status`, `to`, `from` ou mot-clé `q`, avec résumés Markdown lisibles.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-task-handoff
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-task-handoff
```

Autorisations : `tools:register`, `fs:read`, `fs:write`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "handoff_create",
  "arguments": {
    "task": "Finaliser la régression pré-livraison",
    "from": "agent-build",
    "to": "agent-qa",
    "context": {
      "goal": "Valider l'ensemble des tests principaux",
      "done": ["Manifeste de dépendances mis à jour"],
      "pending": ["Exécuter les tests smoke"],
      "files": ["package.json", "test/smoke.test.js"],
      "decisions": ["Conserver la version majeure"]
    }
  }
}
```

Le destinataire peut filtrer `handoff_list` par `to` et `status: "pending"`, consulter le contexte puis appeler `handoff_accept`.

## Stockage local et limites

- **Stockage** : Par défaut dans `.dsh-handoff/handoffs.json` (`{ "version": 1, "handoffs": [] }`), modifiable via le paramètre `path`.
- **Limites** : Registre local de coordination et non bus de messages ; n'avertit pas le destinataire, n'impose pas la lecture et ne synchronise pas entre machines ; JSON simple sans verrouillage où des écritures concurrentes peuvent s'écraser.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0
