# dsh-data-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de validation et comparaison de contrats de données JSON pour DeepSeek Harness.** Valide des objets ou tableaux JSON selon des règles de champs et compare deux versions de contrat avant déploiement. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-data-contract
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-data-contract
```

Exemple en conversation :

> Utilise `contract_validate` sur `./data/users.json` avec `.dsh-data-contract/contract.json`, puis `contract_diff` pour comparer `v1.json` et `v2.json`.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-data-contract
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `contract_validate` | Valide des objets ou tableaux JSON selon un contrat | Entrées `data`/`dataPath` et `contract`/`contractPath` (défaut `.dsh-data-contract/contract.json`) ; renvoie `findings` et un résumé par catégorie |
| `contract_diff` | Compare deux versions de contrat | Entrées `a`/`aPath` et `b`/`bPath` ; renvoie les champs ajoutés, supprimés et modifiés |

## Règles et limites

- **Contraintes prises en charge** : `integer`, `number`, `string`, `boolean`, `required`, `min`/`max`, `pattern` et `enum` ; un champ requis absent, `null` ou vide est signalé `missing`.
- **Chemin par défaut** : Lit `.dsh-data-contract/contract.json` par défaut ; n'écrit aucun fichier d'état.
- **Périmètre** : Valide uniquement les champs de premier niveau ; pas de contrats imbriqués, JSON Schema, coercition, unicité, règles inter-champs ni réécriture ; les champs inconnus sont ignorés.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
