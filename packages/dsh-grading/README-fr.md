# dsh-grading

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Calculateur et validateur de grilles d'évaluation sans état pour DSH : calcule les pourcentages pondérés à partir de notes saisies par un humain et génère des feuilles de notation en attente.

> **Avis de non-affiliation** : `dsh-grading` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Notation de rendu (`grade_submission`)** : évalue un rendu selon une grille ; accepte `scores` comme dictionnaire `id → score` ou tableau `{ id, score, comment }` ; sans `scores`, produit une feuille de notation en attente.
- **Validation et liste (`grade_rubric`)** : prend en charge `action: "validate"` pour vérifier la grille et `action: "list"` pour afficher les identifiants, coefficients et notes maximales.
- **Pourcentage pondéré et bornage** : calcule `Σ(score × weight) / Σ(maxScore × weight) × 100`, borne chaque note dans `[0, maxScore]`, et en notation partielle définit `complete: false`, liste `pending` et calcule le pourcentage sur les seuls critères notés.
- **Exécution sans état** : accepte des données en ligne ou `rubricPath`/`submissionPath`/`scoresPath` sans rien écrire sur le disque.

## Installation

```bash
dsh plugin --profile <name> add dsh-grading
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-grading
```

## Outils et entrées

- **`grade_submission`** : agrège les notes humaines selon la grille ou génère une feuille vierge en l'absence de `scores`.
- **`grade_rubric`** : valide la définition d'une grille ou en liste les critères, poids et barèmes.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.2`
- **Permissions** : `tools:register`

## Limites et licence

Simple calculateur de grille et non correcteur automatique : chaque note provient d'un humain ; le plugin ne juge pas le texte et ne détecte pas le plagiat. Licence Apache-2.0.
