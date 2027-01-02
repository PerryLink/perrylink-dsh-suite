# dsh-clinical-pathway

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de contrôle de chemin clinique pour DeepSeek Harness.** Compare un chemin clinique de référence aux actes enregistrés pour vérifier complétude, ordre des étapes et écarts en jours avec espace réservé aux motifs manquants. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-clinical-pathway
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-clinical-pathway
```

Exemple en conversation :

> Utilise `pathway_check` pour comparer `./data/pathway.json` et `./data/actual.json`, puis `pathway_variance` pour mesurer les écarts en jours.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-clinical-pathway
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `pathway_check` | Contrôle complétude, étapes manquantes et ordre | Entrées `pathway`/`pathwayPath` et `actual`/`actualPath` ; renvoie complétées, manquantes, optionnelles manquantes, inattendues, `orderIssues`, retards, taux de complétude et `ok` |
| `pathway_variance` | Calcule les écarts en jours et motifs manquants | Entrées `pathway`/`pathwayPath`, `actual`/`actualPath` et `toleranceDays` optionnel (`0`) ; renvoie `on-time`/`delayed`/`early`, `reasonPlaceholder`, `unexplained`, `totalDeviationDays` et `totalDelayDays` |

## Règles et limites

- **Logique de validation** : `pathway_check` retourne `ok: false` en cas d'étape obligatoire absente, d'incohérence d'ordre ou de `stepId` inconnu ; le retard seul n'invalide pas `ok`.
- **Écarts et motifs** : `pathway_variance` compte depuis le jour 0 ; sans motif il insère `reasonPlaceholder: "<variance reason not recorded>"` et incrémente `unexplained`, en séparant `totalDeviationDays` signé et `totalDelayDays` positif.
- **Périmètre** : Contrôle administratif uniquement — **ne constitue pas** un avis clinique ou médical. Pas de chemins ramifiés ni de calendriers d'équipe.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
