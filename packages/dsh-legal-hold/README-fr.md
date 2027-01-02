# dsh-legal-hold

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registre local de conservation légale (legal hold), contrôle de complétude et levée (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par une plateforme d'e-discovery.

## Fonctionnalités

`dsh-legal-hold` stocke les enregistrements dans `.dsh-legal-hold/holds.json` (`{ "version": 1, "holds": [] }`, modifiable via `path`) et expose trois outils :

- `hold_create` : crée `{ id, matter, custodians, sources, startedAt, releasedAt, status, notes }` et l'ajoute au registre.
- `hold_check` : contrôle un objet en ligne, un identifiant ou tout le registre, signalant `missing-matter`, `missing-custodians`, `missing-sources`, `missing-startedAt` et `invalid-startedAt`.
- `hold_release` : enregistre la levée d'une conservation avec horodatage et note optionnelle (idempotent).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-legal-hold
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-legal-hold
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Enregistrez une conservation avec `hold_create` (`matter`, `custodians`, `sources`, `startedAt`).
2. Vérifiez la complétude avec `hold_check`.
3. Consignez la levée avec `hold_release`.

## Limites et avertissement

- Aide locale de tenue de registre uniquement ; ne constitue pas un conseil juridique ni un système de préservation des preuves.
- Ne gèle pas de données, ne notifie pas les détenteurs et n'offre ni verrouillage ni piste d'audit infalsifiable.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
