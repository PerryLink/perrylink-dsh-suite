# dsh-audit-stream

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Flux d'audit JSONL chaîné par hachage pour DeepSeek Harness.** Maintient un journal en ajout seul avec chaîne SHA-256, vérification d'intégrité, lecture de fin de flux et export JSONL ou CEF simple. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-audit-stream
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-audit-stream
```

Ajouter et vérifier des événements :

> Utilise `audit_append` pour enregistrer une approbation de déploiement, puis `audit_tail` pour lire les 5 dernières entrées et vérifier l'intégrité de la chaîne.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-audit-stream
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `audit_append` | Ajouter une entrée chaînée SHA-256 | Écrit l'événement relié à `prevHash` (64 zéros à la genèse) |
| `audit_tail` | Lire les dernières entrées et vérifier | Retourne les N dernières entrées et l'état d'intégrité |
| `audit_export` | Exporter le flux d'audit | Exporte au format JSONL ou CEF simple |

## Stockage et limites

- **Chemin par défaut** : `.dsh-audit/stream.jsonl` (modifiable via `streamPath`).
- **Détection d'altération** : chaque ligne inclut son SHA-256 et le hachage précédent pour repérer toute modification antérieure.
- **Portée** : **détecte l'altération** sans être infalsifiable — pas de signature cryptographique, d'ancrage distant ni de verrou fichier ; la troncature en fin de flux n'est pas détectable localement seule.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans réseau ; déclare `tools:register`, `fs:read` et `fs:write` pour `.dsh-audit/`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
