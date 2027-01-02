# dsh-clinical-trial

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de pré-contrôle documentaire d'essais cliniques (GCP / CTMS) pour DeepSeek Harness.** Vérifie la complétude des documents, le consentement éclairé, la logique des dates, les journaux d'événements indésirables (AE), le monitoring et les déviations ouvertes avant revue humaine. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-clinical-trial
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-clinical-trial
```

Exemple en conversation :

> Utilise `trial_check` sur `./data/trial.json` pour contrôler les documents GCP et le journal AE, puis `trial_summary` pour la synthèse de complétude.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-clinical-trial
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `trial_check` | Contrôle checklist GCP/CTMS, dates, consentement et AE | Entrée `trial` ou `trialPath` ; signale l'absence de `protocol`/`icf`/`consent`/`aeLog`/`monitoring`/`deviation`, `signed: false`/`approved: false`, dates invalides/futures, consentement antérieur à la version ICF, SAE sans déclaration ou inversé, monitoring en retard et déviations ouvertes |
| `trial_summary` | Résume la complétude du dossier | Entrée `trial` ou `trialPath` ; renvoie présents/manquants, taux de complétude, documents manquants et comptes par sévérité |

## Règles et limites

- **Checklist et dates** : Vérifie les six groupes documentaires, indicateurs de signature/approbation, chronologie version/approbation/visite, dates consentement-ICF et chronologie AE/SAE.
- **Chemins par présence uniquement** : Les chemins de fichiers ne sont vérifiés que pour leur présence ; aucun fichier externe n'est ouvert.
- **Périmètre** : Pré-contrôle documentaire uniquement — **ne constitue pas** une conclusion de conformité GCP ni un avis médical.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
