# dsh-injection-lab

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Laboratoire hors ligne de test d'injection de prompt pour DSH incluant 12 cas regex intégrés, rapport de détections et score de risque sans appel de modèle ni écriture d'état.

> **Avis de non-affiliation** : `dsh-injection-lab` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Analyse d'injection (`injection_run`)** : teste `text` en ligne ou `textPath` sur 12 cas intégrés (ou `casesPath`), renvoyant détections avec extraits et conseils, cas non déclenchés, `score` (pourcentage de cas touchés) et `risk` (sévérité maximale).
- **Liste des cas (`injection_cases`)** : affiche `id`, `name`, `severity`, `advice` et `pattern` des cas intégrés, avec `limit` optionnel.
- **12 cas intégrés** : couvre contournement d'instructions, exfiltration de prompt système, détournement de rôle, jailbreak, injection d'outils/commandes, exfiltration de données, vol d'identifiants, charges encodées, caractères invisibles, pression d'autorité/urgence, confusion de hiérarchie et HTML masqué.
- **Cas personnalisés sans état** : évalue des regex JavaScript (`gi`), ignore les motifs invalides et n'écrit aucun fichier.

## Installation

```bash
dsh plugin --profile <name> add dsh-injection-lab
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-injection-lab
```

## Outils et entrées

- **`injection_run`** : analyse en lecture seule de `text`/`textPath` et `casesPath` optionnel.
- **`injection_cases`** : liste les cas intégrés, leurs motifs et leurs recommandations.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`

## Limites et licence

Laboratoire heuristique de motifs uniquement, pas un classificateur ni un bac à sable : faux positifs et faux négatifs sont possibles et un score élevé signifie « correspond à des motifs connus », non « compromis ». N'exécute aucune charge et n'applique aucun blocage. Licence Apache-2.0.
