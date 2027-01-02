# dsh-litigation-timeline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH d'extraction chronologique de contentieux, d'analyse des écarts par étape et d'export Markdown/CSV (version `0.1.2`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un greffe judiciaire.

## Fonctionnalités

`dsh-litigation-timeline` n'écrit aucun état par défaut (écriture uniquement si `outputPath` est fourni) et expose trois outils :

- `timeline_extract` : parcourt `text` ou `textPath` et renvoie `{ date, text, raw, line, index }` triés chronologiquement ; reconnaît `2026-01-02`, `2026年1月2日`, `Jan 2, 2026` et `2 January 2026`, ignore les dates invalides comme `2026-02-30` et sépare plusieurs dates sur une même ligne.
- `timeline_gaps` : calcule les écarts consécutifs, le plus grand écart, les étapes trouvées/manquantes et la couverture (étapes par défaut : `filing`/`service`/`answer`/`discovery`/`trial`/`judgment` avec alias chinois).
- `timeline_export` : exporte en `md` ou `csv` ; écrit sur disque uniquement si `outputPath` est fourni (avec création des dossiers parents) et protège les cellules CSV commençant par une formule avec `'`.

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-litigation-timeline
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-litigation-timeline
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Extrayez les événements datés avec `timeline_extract`.
2. Analysez les écarts et étapes manquantes avec `timeline_gaps`.
3. Exportez en Markdown ou CSV sécurisé via `timeline_export`.

## Limites et avertissement

- Aide à la rédaction basée sur des lignes et des dates explicites ; ne constitue ni un conseil juridique ni un rôle officiel de tribunal.
- Ne traite pas les dates relatives, plages de dates ni délais légaux ; les étapes reposent sur des mots-clés et les écarts sur des jours calendaires.

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
