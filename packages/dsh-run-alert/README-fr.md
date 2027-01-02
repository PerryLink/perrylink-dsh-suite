# dsh-run-alert

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Évaluation ponctuelle en lecture seule des alertes sur métriques d'exécution et validation des règles pour DSH. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Après une exécution par lots ou un contrôle CI, il est utile de vérifier immédiatement si le taux d'échec, le coût, la durée ou les tokens dépassent les seuils sans déployer une pile de supervision. `dsh-run-alert` lit `.dsh-alert/rules.json` en lecture seule, évalue des moyennes glissantes à un instant donné et distingue les règles déclenchées, non déclenchées (avec motif) et invalides.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `alert_check` | Évalue les règles sur un instantané de métriques | Accepte `metrics` (scalaires, tableaux, `{ values }` ou `{ samples }`) et un chemin de règles optionnel ; retourne `triggered`, `untriggered` avec motifs, règles `invalid` ignorées (non fatal) et `summary` |
| `alert_rules` | Liste ou valide le fichier de règles | Accepte `action: "list"` ou `"validate"` ; retourne les règles ou le diagnostic de validation |

Champs pris en charge : `metric` (`failureRate` 0–1, `cost`, `durationMs`, `tokens`), `op` (`>`, `<`, `>=`), `threshold` fini et `window` entier positif (par défaut `1`, moyenne des `window` derniers échantillons numériques ; un scalaire a toujours `samples: 1`). Les règles invalides sont ignorées avec motif sans interrompre l'évaluation.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-run-alert
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-run-alert
```

## Démarrage rapide et configuration

1. **Valider les règles** : créez `.dsh-alert/rules.json` et appelez `alert_rules` (`action: "validate"` ou `"list"`).
2. **Évaluer les métriques** : appelez `alert_check` avec votre instantané `metrics` pour inspecter `triggered`, `untriggered`, `invalid` et `summary`.

Lit `.dsh-alert/rules.json` en lecture seule (lève une erreur indiquant le chemin résolu si absent ou invalide) et n'écrit rien sur disque.

## Limites, sécurité et documentation

- **Évaluation ponctuelle uniquement** : sans historique, cooldown, déduplication, hystérésis ni règles de maximum ou percentile.
- **Aucune notification externe** : n'envoie pas d'alertes Slack, e-mail ou webhook ; retourne des résultats structurés.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
