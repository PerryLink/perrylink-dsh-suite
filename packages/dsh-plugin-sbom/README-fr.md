# dsh-plugin-sbom

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de génération déterministe de SBOM au niveau fichier et de vérification SHA-256 pour répertoires de plugins (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par une plateforme de signature logicielle.

## Fonctionnalités

`dsh-plugin-sbom` ne code aucun chemin d'état en dur (`outPath` choisi par l'appelant) et expose deux outils :

- `sbom_generate` : calcule le SHA-256 de chaque fichier régulier de `pluginDir` (hors `node_modules`, `.git`, `.hg`, `.svn` et liens symboliques), renvoie un `DSH-Plugin-SBOM` déterministe sans horodatage (`rootHash` et `components` triés) et écrit optionnellement dans `outPath`.
- `sbom_verify` : compare `pluginDir` à un `sbom` en ligne ou `sbomPath`, renvoyant `missing`, `changed`, `extra` et `verified` (ignore le fichier SBOM lui-même s'il se trouve dans `pluginDir`).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-plugin-sbom
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-plugin-sbom
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Générez un SBOM fichier déterministe via `sbom_generate`.
2. Contrôlez les fichiers manquants, modifiés ou ajoutés via `sbom_verify`.

## Limites

- SBOM fichier non signé uniquement ; ne résout ni ne hache le contenu des dépendances et n'analyse pas les vulnérabilités.
- `sbom_verify` vérifie uniquement noms et empreintes SHA-256 (dérive accidentelle, pas un attaquant déterminé) ; sans signature, PKI, journal de transparence ni interface.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
