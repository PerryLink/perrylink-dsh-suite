# dsh-scheduler-plus

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin de planification de tâches récurrentes à deux phases avec dépendances et tentatives pour DSH (DeepSeek Shell), superposé à la planification officielle sans jamais énumérer, modifier, mettre en pause ni annuler les entrées officielles.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Enregistrement de tâches (`job_add`)** : Ajoute une tâche avec `intervalMinutes`, `command`, `dependsOn` et `retries` (identifiant dérivé par défaut de la commande ; rejette les doublons).
- **Inspection d'état (`job_list`)** : Affiche le statut (`pending` / `ok` / `running` / `failed` / `done`), `nextRun`, l'échéance, les dépendances bloquantes et les compteurs d'échecs.
- **Exécution en deux phases (`job_run`)** : Le premier appel renvoie les commandes arrivées à échéance et les marque `running` ; le second appel avec `id` et `result: "ok" | "failed"` enregistre le résultat et planifie la prochaine exécution (passer `id` déclenche même si `nextRun` est futur).
- **Dépendances et tentatives** : Une dépendance est satisfaite après au moins une exécution réussie (`ok` ou `done`) ; un échec consomme une tentative jusqu'à l'état `failed`.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-scheduler-plus
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-scheduler-plus
```

Déclarations d'autorisations : `tools:register`, `fs:read`, `fs:write`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "job_add",
  "arguments": {
    "intervalMinutes": 30,
    "command": "sync-metrics",
    "dependsOn": ["fetch-raw"],
    "retries": 2
  }
}
```

Appelez ensuite `job_list` pour voir les tâches prêtes, puis `job_run` pour récupérer les commandes échues et confirmer le résultat (`ok` ou `failed`).

## Stockage local et limites

- **Stockage** : Fichier local `.dsh-jobs/jobs.json` (`{ "version": 1, "jobs": [...] }`).
- **Limites** : Ne lance aucun processus shell et ne possède aucun minuteur en arrière-plan ; une tâche bloquée en `running` après un crash se débloque via `job_run` avec `{ id, result: "failed" }` ; fichier JSON local unique sans verrouillage, sans coordination multi-hôtes et sans analyseur cron.

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0
