# dsh-race

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Planification en lecture seule de courses multimodèles et notation pondérée par grille d'évaluation pour DSH. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Avant d'évaluer plusieurs modèles côte à côte, il faut dimensionner la matrice modèle × prompt et son budget de coût abstrait, puis classer les résultats selon une grille pondérée déterministe. `dsh-race` sépare la planification et le calcul des scores dans des outils locaux en lecture seule sans les coupler à des appels de modèles.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `race_plan` | Déploie une course en exécutions modèle × prompt avec synthèse des coûts | Accepte `race` en ligne ou `path` (par défaut `.dsh-race/races.json`) ; utilise `task` si `prompts` est omis ; retourne coût par exécution, coût total estimé, modèle le moins cher et modèle le plus qualitatif |
| `race_score` | Note et classe les modèles selon une grille pondérée | Accepte `{ model, scores }` et `{ criteria }` ou `{ weights, max }` ; borne à `0..max`, traite les valeurs absentes/non numériques comme `0`, départage par plus faible `cost` puis nom du modèle ; retourne `winner`, `gap`, `ties` et modèles manquants |

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-race
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-race
```

## Démarrage rapide et configuration

1. **Planifier les exécutions** : préparez `.dsh-race/races.json` (ou passez `path` / `race`) et appelez `race_plan` pour inspecter la matrice et le coût total estimé.
2. **Calculer le classement** : transmettez vos notes à `race_score` avec `{ criteria }` (ou `{ weights, max }`) pour obtenir le gagnant, l'écart, les égalités et les modèles manquants.

Lit `.dsh-race/races.json` par défaut (surchargeable) et n'écrit rien sur disque.

## Limites, sécurité et documentation

- **Planification et notation uniquement** : ce n'est pas un routeur de modèles ; n'appelle aucune API de modèle, n'exécute pas de prompts, ne mesure pas la latence et ne vérifie pas les réponses.
- **Unité de coût abstraite** : `cost` est une unité abstraite fournie par l'appelant et non un tarif fournisseur en direct.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
