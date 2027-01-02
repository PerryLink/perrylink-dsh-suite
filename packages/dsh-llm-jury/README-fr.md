# dsh-llm-jury

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH local de collecte de votes multi-modèles, décompte pondéré par confiance et suivi des divergences (version `0.1.1`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un fournisseur de modèles.

## Fonctionnalités

`dsh-llm-jury` enregistre les votes dans `.dsh-vote/votes.json` par remplacement atomique (modifiable via `path`) et expose deux outils :

- `vote_collect` : ajoute `{ model, answer, confidence, weight? }` à une question ; rejette les questions ou réponses vides, utilise `confidence` (`0..1`, défaut `0.5`) et `weight` non négatif (défaut `1`).
- `vote_tally` (lecture seule) : regroupe les réponses équivalentes sans tenir compte de la casse ni des espaces, calcule le gagnant, la part de poids effectif (`weight × confidence`), `agreement`, `disagreement = 1 - agreement`, les divergences et le niveau de consensus (`unanimous` 1 groupe, `strong` ≥75 %, `lean` ≥50 %, `split` <50 %, `none` aucun vote).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-llm-jury
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-llm-jury
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Enregistrez chaque réponse de modèle via `vote_collect`.
2. Lancez `vote_tally` pour consulter le gagnant pondéré, le consensus et les divergences.

## Limites

- Simple calcul arithmétique sur des données autodéclarées ; ne constitue pas un oracle de vérité.
- Ne vérifie pas l'exactitude des réponses, ne détecte pas les doubles votes et n'authentifie pas les modèles.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
