# dsh-entity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin léger de résolution et fusion d'entités pour DeepSeek Harness.** Normalise noms, e-mails, téléphones et organisations, regroupe les doublons probables par correspondance exacte et Jaccard pondéré, puis fusionne chaque groupe en une entité canonique avec alias. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-entity
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-entity
```

Exemple en conversation :

> Utilise `entity_resolve` sur `.dsh-entity/records.json` (`threshold: 0.7`), puis `entity_merge` pour produire les entités canoniques et alias.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-entity
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `entity_resolve` | Note les paires et regroupe les doublons | Entrées `records`/`recordsPath` (défaut `.dsh-entity/records.json`) et `threshold` (`0.7`) ; renvoie `clusters` et liens retenus |
| `entity_merge` | Fusionne chaque groupe en une entité canonique | Entrées `clusters` et enregistrements ; renvoie entités canoniques, alias et identifiants non appariés |

## Règles de correspondance et limites

- **Score et transitivité** : E-mail exact ≥ `0.95`, téléphone exact `0.85`, nom normalisé exact `0.80` ; sinon Jaccard pondéré sur nom (`0.7`), organisation (`0.2`) et partie locale de l'e-mail (`0.1`), fusionné transitivement dès le seuil atteint.
- **Entrée par défaut** : Lit `.dsh-entity/records.json` (tableau ou `{ "records": [...] }`) sans jamais modifier la source.
- **Périmètre** : Correspondance lexicale déterministe uniquement — pas de distance d'édition, translittération, surnoms ni équivalence d'indicatif pays ; conçu pour de petits volumes et à relire avant fusion.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
