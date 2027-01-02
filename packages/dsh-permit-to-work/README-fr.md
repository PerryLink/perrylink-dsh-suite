# dsh-permit-to-work

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH hors ligne de contrôle de permis de travail (PTW), d'enregistrement d'approbations et de vérification de validité (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un éditeur EHS/MES.

## Fonctionnalités

`dsh-permit-to-work` expose deux outils :

- `permit_check` (lecture seule) : contrôle `permit`/`permitPath` et `now` optionnel sur les champs requis, les mesures de travaux à haut risque (`hot-work`/`confined-space`/`working-at-height`/`electrical`/`excavation`/`lifting`), les approbations (`area-authority`, `safety`) et la fenêtre de validité, retournant `ok`, `decision`, `phase`, `findings`, `missingControls`, `missingApprovals` et `summary`.
- `permit_approve` : ajoute une approbation dans `permitPath` et écrit dans `outPath` (ou met à jour `permitPath` sur place) ; refuse les rôles en double, dates futures, permis expirés/terminés, dates invalides et permis bloqués par des contrôles manquants.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-permit-to-work
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-permit-to-work
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Vérifiez contrôles, approbations et validité avec `permit_check`.
2. Consignez les approbations d'autorité de zone et sécurité avec `permit_approve`.

## Limites et avertissement

- Aide de liste de contrôle et de tenue de registre uniquement ; pas un système officiel de délivrance de permis ni une approbation légale ou sécurité.
- Les contrôles et rôles intégrés sont des exemples basés sur des sous-chaînes ; ne vérifie pas les signatures, formations, relevés gaz ni identités, et ne se connecte pas à un système EHS/MES.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
