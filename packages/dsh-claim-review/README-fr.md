# dsh-claim-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Liste de pré-vérification déterministe de demandes d'indemnisation médicale et d'assurance pour DeepSeek Harness.** Contrôle pièces requises, types autorisés, bornes de montant, cohérence des dates et correspondance des diagnostics, avec synthèse par lot. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-claim-review
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-claim-review
```

Pré-vérifier un dossier dans la conversation :

> Exécute `claim_check` sur `./claims/claim-001.json` pour vérifier pièces, plafonds et diagnostics, puis `claim_summary` pour le bilan du lot.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-claim-review
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `claim_check` | Pré-vérifier une demande unique | Accepte `claim` / `claimPath` et optionnel `rules` / `rulesPath` ; retourne `ok: false` sur constat `critical` / `high` / `medium` |
| `claim_summary` | Synthétiser un lot de demandes | Accepte `claims` / `claimsPath` ; retourne taux de conformité, sévérités et anomalies agrégées |

## Règles et limites

- **Règles configurables** : prend en charge `requiredDocuments`, `allowedTypes`, `requireDiagnosis`, `diagnosisPatterns`, `diagnosisWhitelist`, `minAmount`, `maxAmount` et `maxSubmissionLagDays`.
- **Seuil de gravité** : marque `ok: false` dès qu'un constat `critical`, `high` ou `medium` apparaît.
- **Portée** : **pré-vérification déterministe** uniquement — **ne constitue pas** une décision d'indemnisation ni un avis médical ; utiliser `dsh-fraud` pour les doublons ou dossiers altérés.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans état et lecture seule, sans réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
