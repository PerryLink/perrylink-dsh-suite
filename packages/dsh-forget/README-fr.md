# dsh-forget

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Exécuteur local de règles de rétention et d'oubli de données pour DSH (planification et application de suppression ou d'anonymisation sur des enregistrements JSON / JSONL).

> **Avis de non-affiliation** : `dsh-forget` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Simulation en lecture seule (`forget_plan`)** : évalue les règles sans modifier les fichiers et renvoie pour chaque enregistrement l'action (`delete` / `redact` / `keep`), les compteurs, `ageDays` et les identifiants de règles correspondants.
- **Application protégée (`forget_apply`)** : s'exécute par défaut avec `dryRun: true` ; n'écrit dans `outputPath` (par défaut `.dsh-forget/records.applied.json`) qu'avec `dryRun: false` et refuse d'écraser le fichier source.
- **Priorité à la première correspondance** : la première règle correspondante s'applique (`keep` permet d'exempter) ; `match.type` accepte chaîne, tableau ou omission ; `olderThanDays` compare `>=` par rapport à `now` (horodatages invalides non retenus, `ageDays: -1`).
- **Caviardage avec métadonnées conservées** : `redact` préserve `id`, `type`, horodatage, `tags` et `tenant`, remplace les autres champs par `[REDACTED]` et renseigne `redactedFields`.

## Installation

```bash
dsh plugin --profile <name> add dsh-forget
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-forget
```

## Outils et fichiers d'état

- **`forget_plan`** : lit un tableau JSON, `{ "records": [...] }`, un objet unique ou du JSONL et retourne le plan détaillé.
- **`forget_apply`** : génère le fichier transformé sans altérer la source. Fichiers d'état par défaut : `.dsh-forget/rules.json`, `.dsh-forget/records.json`, `.dsh-forget/records.applied.json`.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`, `fs:read`, `fs:write`

## Limites et licence

Ce plugin est un transformateur d'enregistrements et non un outil d'effacement sécurisé : il ne garantit aucune suppression dans les sauvegardes, instantanés ou journaux. Licence Apache-2.0.
