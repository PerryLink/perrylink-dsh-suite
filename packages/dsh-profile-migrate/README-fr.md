# dsh-profile-migrate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Exportation normalisée, importation différentielle et validation de schéma pour les profils DSH. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`, `fs:read`, `fs:write`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Copier manuellement des profils JSON DSH entre machines ou environnements risque d'écraser des versions épinglées ou des réglages locaux. `dsh-profile-migrate` normalise les profils en instantanés `version: 1`, classe clairement les écarts avant toute écriture et conserve les versions en conflit pour arbitrage humain.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `profile_export` | Normalise et valide un instantané de profil | Accepte `input` ou `inputPath` et `outPath` optionnel ; produit `{ version: 1, plugins: [...], settings: {} }` et écrit éventuellement `outPath` |
| `profile_import` | Compare un profil exporté au profil courant et fusionne sur demande | Accepte `exported`/`exportPath` et `current`/`currentPath` ; retourne `added`, `removed`, `changed`, `conflict`, `unchanged` ; écrit dans `currentPath` uniquement si `dryRun: false` et `currentPath` fourni |
| `profile_check` | Valide la structure d'un profil | Accepte un objet ou un chemin ; retourne les erreurs `{ path, message }` |

Sémantique des écarts : `changed` désigne même nom et même version avec `enabled` ou `config` différent ; `conflict` désigne même nom avec deux versions connues différentes (la version courante est conservée jusqu'à décision humaine).

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-profile-migrate
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-profile-migrate
```

## Démarrage rapide et configuration

1. **Valider et exporter** : lancez `profile_check` sur la source, puis `profile_export` avec `inputPath` et `outPath`.
2. **Simuler avant fusion** : lancez `profile_import` avec `exportPath` et `currentPath`, inspectez `added`, `changed` et `conflict`, puis passez `dryRun: false` pour écrire.

Aucune configuration globale requise ; seuls les chemins fournis par l'appelant sont utilisés.

## Limites, sécurité et documentation

- **Chemins explicites uniquement** : ne lit ni n'écrit le magasin de profils actif de DSH, ne télécharge pas de plugins, ne résout pas les conflits `settings` et n'annule pas les écritures.
- **Préservation en cas de conflit** : la version courante est toujours conservée lors d'un conflit de version.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
