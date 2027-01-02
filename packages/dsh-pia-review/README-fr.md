# @perrylink/dsh-pia-review

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de pré-évaluation d'impact vie privée PIPL/GDPR et liste de contrôle en huit points (paquet `@perrylink/dsh-pia-review`, version `0.1.1`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par une autorité de régulation ou un cabinet juridique.

## Fonctionnalités

`@perrylink/dsh-pia-review` n'écrit aucun état et n'effectue aucun appel réseau (lecture uniquement du `inputPath` optionnel), via deux outils :

- `privacy_assess` : évalue `input` ou `inputPath` (`dataTypes`, `purpose`, `retentionDays`, `crossBorder`, `consent`, `thirdParties`) et retourne `risk`, `score`, `findings`, `missingControls`, `recommendations` et `summary`, vérifiant les champs manquants, données sensibles sans consentement séparé, transferts transfrontaliers sans mécanisme reconnu, tiers sans DPA et déclencheurs d'AIPD.
- `privacy_checklist` : renvoie la liste de huit contrôles avec preuves à demander et ancrage juridique.

## Installation et prérequis

```bash
dsh plugin --profile <name> add @perrylink/dsh-pia-review
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-pia-review
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`

## Démarrage rapide

1. Évaluez un plan de traitement JSON avec `privacy_assess`.
2. Utilisez `privacy_checklist` pour préparer les justificatifs avant revue par un juriste ou DPO.

## Limites et avertissement

- Aide au pré-filtrage uniquement, pas un conseil juridique ni une certification de conformité PIPL/GDPR.
- Repose sur une heuristique de champs et mots-clés ; ne vérifie ni consentements réels, ni contrats, ni mesures de sécurité. Consultez un avocat ou un DPO qualifié.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
