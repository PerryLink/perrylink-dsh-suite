# dsh-mes-connector

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de mappage déclaratif et de validation hors ligne de champs MES/ERP pour enregistrements JSON plats (version `0.1.3`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un éditeur MES/ERP/SCADA.

## Fonctionnalités

`dsh-mes-connector` n'écrit aucun état et traite uniquement du JSON local via deux outils :

- `mes_map` : prend `records`/`recordsPath` et `mapping`/`mappingPath` et retourne `ok`, `summary`, les `records` mappés, `errors`, `mappingErrors` et `warnings`. Gère `direct`, `number` (supprime les virgules), `date` (UTC ISO 8601) et `uppercase` sur des clés de premier niveau déclarées dans `sourceFields`/`targetFields` (cible dupliquée = erreur ; la première règle prévaut si l'exécution continue).
- `mes_validate` : valide le `mapping` en ligne sans toucher aux enregistrements et retourne `ok`, `errors`, `warnings` et `summary`.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-mes-connector
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-mes-connector
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`

## Démarrage rapide

1. Validez la table de correspondance avec `mes_validate`.
2. Transformez les enregistrements JSON locaux via `mes_map` et examinez les erreurs par ligne.

## Limites

- Outil hors ligne de mappage et de validation uniquement ; aucune connexion temps réel MES/ERP/SCADA/OPC, ni authentification ni appel réseau.
- Clés de premier niveau uniquement (pas de chemins imbriqués, de découverte de schéma ni de conversion d'unités) ; `number` ne gère pas les symboles monétaires.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
