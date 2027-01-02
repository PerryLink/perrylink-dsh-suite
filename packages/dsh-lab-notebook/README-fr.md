# dsh-lab-notebook

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de cahier de laboratoire local en JSONL avec saisie, recherche et export Markdown (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par une plateforme ELN officielle.

## Fonctionnalités

`dsh-lab-notebook` ajoute des entrées structurées dans `.dsh-lab/notebook.jsonl` via trois outils :

- `lab_add` : ajoute `{ id, ts, title, body, tags, attachments }`, normalise les tags et pièces jointes, ajoute un suffixe aux identifiants dupliqués et utilise l'horodatage courant si `ts` est absent.
- `lab_query` : filtre par tag exact, texte libre et plage de dates ISO inclusive, en conservant les correspondances les plus récentes par ordre chronologique.
- `lab_export` : écrit tout le cahier en Markdown chronologique (par défaut `.dsh-lab/notebook.md`) et renvoie le contenu.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-lab-notebook
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-lab-notebook
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Ajoutez une expérience avec `lab_add` (titre, corps, tags, références de pièces jointes).
2. Recherchez avec `lab_query` par tag, mot-clé ou plage ISO.
3. Exportez en Markdown chronologique via `lab_export`.

## Limites

- Fichier JSONL local sans verrouillage (`.dsh-lab/notebook.jsonl`) ; des écritures concurrentes peuvent s'entrelacer.
- Pas de signature, chiffrement, contrôle d'accès ni copie des pièces jointes (références uniquement).
- Recherche par balayage complet du fichier.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
