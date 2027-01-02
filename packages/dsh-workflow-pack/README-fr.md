# dsh-workflow-pack

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin en lecture seule de planification et de validation de modèles de flux de travail pour DSH (DeepSeek Shell) listant les modèles JSON intégrés ou personnalisés, construisant des plans topologiques en couches et détectant cycles et étapes invalides.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Lister les modèles (`workflow_pack_list`)** : Parcourt le dossier intégré `templates/` ou un `templatesDir` personnalisé avec le nombre d'étapes et l'état de validité.
- **Construire des plans en couches (`workflow_plan`)** : Charge `{ id, name, steps: [{ id, title, dependsOn, inputs }] }` via `templateId`, `templatePath` ou `template` en ligne, regroupe les étapes indépendantes par couche et renvoie couches ordonnées, ordre total, cycles et étapes bloquées.
- **Valider la structure (`workflow_validate`)** : Signale identifiants dupliqués, dépendances inconnues et cycles ; les modèles invalides sont rapportés sans jamais être exécutés.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-workflow-pack
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-workflow-pack
```

Autorisations : `tools:register`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "workflow_plan",
  "arguments": {
    "templateId": "release-check"
  }
}
```

Explorez `templates/` avec `workflow_pack_list`, vérifiez vos définitions avec `workflow_validate` puis générez le plan avec `workflow_plan`.

## Modèles et limites

- **Ressources en lecture seule** : Les modèles JSON fournis résident en lecture seule dans `templates/` ; aucune écriture sur disque n'est effectuée.
- **Limites** : Aide à la planification et à la validation, pas un moteur d'exécution ; n'exécute aucune étape, ne planifie pas de tâches, ne relance pas les échecs, n'impose aucune conformité, ne répare pas les cycles et n'estime ni durée, ni coût, ni contention de ressources.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0
