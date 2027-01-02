# dsh-ip-portfolio

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin DSH de registre local de propriété intellectuelle (brevets, marques, droits d'auteur), contrôle des renouvellements et rapports (version `0.1.3`).

> Plugin tiers indépendant (maintenu par `perrylink`). Non affilié ni approuvé par le projet principal DSH ni par un office officiel de propriété intellectuelle.

## Fonctionnalités

`dsh-ip-portfolio` suit vos actifs PI dans un registre JSON local (`.dsh-ip/portfolio.json`) via trois outils :

- `ip_add` : ajoute un actif `patent`, `trademark` ou `copyright` (génère automatiquement `id` si absent et ajoute un suffixe en cas de doublon ; `status` : `draft` / `pending` / `active` par défaut / `expired` / `abandoned` / `renewed`).
- `ip_check` : signale les champs manquants, dates invalides, incohérences chronologiques, actifs expirés, renouvellements à échéance dans la fenêtre configurée et dates de renouvellement manquantes.
- `ip_report` : génère un rapport Markdown ou CSV (n'écrit sur disque que si `outPath` est fourni).

## Installation et prérequis

```bash
dsh plugin --profile <name> add dsh-ip-portfolio
```

Ou depuis le monorepo par chemin local :

```bash
dsh plugin --profile <name> add ./packages/dsh-ip-portfolio
```

- DSH : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- Node.js : `^24.22.3 || >=26.13.1`
- Capacités : `tools:register`, `fs:read`, `fs:write`

## Démarrage rapide

1. Ajoutez un actif avec `ip_add` (type, titre, juridiction, dates, statut).
2. Lancez `ip_check` pour vérifier les échéances, expirations et erreurs de saisie.
3. Exportez le portefeuille en Markdown ou CSV via `ip_report` (`portfolioPath` remplace `.dsh-ip/portfolio.json`).

## Limites et avertissement

- Outil local de registre et de rappel uniquement ; ne constitue pas un conseil juridique.
- Ne consulte aucun registre officiel, ne vérifie pas la titularité et ne dépose aucun renouvellement.
- L'état est stocké localement dans `.dsh-ip/portfolio.json` (`{ "assets": [...] }`).

## Documentation et licence

- [Référence détaillée](docs/DETAIL.md) · [Présentation marché (EN)](docs/MARKET-en.md) · [Présentation marché (ZH)](docs/MARKET-zh.md) · [Scénario de captures](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 ([LICENSE](LICENSE))
