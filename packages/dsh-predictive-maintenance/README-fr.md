# dsh-predictive-maintenance

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Plugin d'évaluation heuristique des risques et de planification de maintenance prédictive à partir d'instantanés d'actifs. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Les équipes de maintenance analysent souvent des indicateurs épars—heures de fonctionnement, cycles, température, vibration et jours depuis le dernier entretien—sans moyen rapide de hiérarchiser les interventions. `dsh-predictive-maintenance` transforme des instantanés individuels ou de parc en scores heuristiques transparents de 0 à 100, niveaux de sévérité et plans par horizon entièrement hors ligne.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `maintenance_score` | Évalue le score de risque d'un actif unique | Accepte `asset` ou `assetPath` et `thresholds` optionnels ; retourne `id`, `score` (0–100), `level` (`low`/`moderate`/`high`/`critical`), `reasons`, `missing` et `summary` |
| `maintenance_plan` | Construit un planning de maintenance filtré par horizon pour plusieurs actifs | Accepte `assets` ou `assetsPath` et `horizonDays` optionnel (par défaut `30`) ; retourne les `items` échus, `warnings` et compteurs `summary` incluant `deferred` et `incomplete` |

Métriques optionnelles et poids par défaut (un champ absent n'ajoute aucun risque et incrémente `incomplete`) : `runtimeHours` (poids 25, alerte 6000 / critique 9000), `cycles` (poids 20, 400000 / 600000), `temperatureC` (poids 15, 70 / 90), `vibrationMm` (poids 25, 3.5 / 6) et `lastServiceDays` (poids 15, 120 / 180). Niveaux : `low` (<20), `moderate` (<45), `high` (<70), `critical` (≥70). Échéances : immédiat (0j, ≥70), urgent (7j, ≥45), planifié (30j, ≥20), surveillance (90j, >0), suivi seul (0).

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-predictive-maintenance
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-predictive-maintenance
```

## Démarrage rapide et configuration

1. **Évaluer un actif** : appelez `maintenance_score` avec `asset` (ou `assetPath`) et, si besoin, personnalisez `thresholds`.
2. **Planifier un parc** : appelez `maintenance_plan` avec `assets` (ou `assetsPath`) et `horizonDays` (par défaut `30`) pour inspecter `items`, `warnings` et `deferred`.

Aucun fichier de configuration global n'est requis et aucun état n'est écrit sur disque.

## Limites, sécurité et documentation

- **Score heuristique par seuils uniquement** : ce n'est pas un modèle ML entraîné ; pas d'analyse de séries temporelles, de prévision de durée de vie résiduelle (RUL) ni de remplacement des limites de sécurité OEM.
- **Hors ligne et sans état** : aucune connexion aux capteurs, historiens, PLC, SCADA, MES ou au réseau, et aucune persistance locale.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
