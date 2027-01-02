# dsh-workspace-index

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Plugin léger d'indexation locale par sous-chaîne pour DSH (DeepSeek Shell) construisant un index JSON interrogeable à partir d'entrées de fichiers fournies par l'appelant et les filtrant par texte, étiquette et extension.

> **Avis d'indépendance** : Projet communautaire indépendant maintenu par PerryLink, non affilié à DeepSeek ni à l'équipe officielle de DSH.

## Fonctionnalités principales

- **Construire l'index (`index_build`)** : Accepte `files` en ligne ou `filesPath` contenant `{ path, size?, tags?, text? }` (`size` correspond par défaut à la longueur en octets UTF-8 de `text`, les chemins en double conservent la dernière entrée et les chemins sont relatifs à `root`), puis écrit dans `.dsh-workspace-index/index.json` ou `indexPath`.
- **Interroger l'index (`index_query`)** : Filtre un index enregistré ou un objet `index` en ligne selon `{ text, tag, ext, limit }`.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-workspace-index
# Ou depuis un clone local du monorepo
dsh plugin --profile <name> add ./packages/dsh-workspace-index
```

Autorisations : `tools:register`, `fs:read`, `fs:write`. Compatibilité : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.

## Exemples d'utilisation

```json
{
  "tool": "index_build",
  "arguments": {
    "root": "/workspace/demo",
    "files": [
      { "path": "/workspace/demo/src/app.js", "tags": ["core"], "text": "export function run() {}" }
    ]
  }
}
```

Une fois construit, recherchez avec `index_query` (par exemple `{ "text": "export", "ext": ".js", "limit": 20 }`).

## Stockage local et limites

- **Stockage** : Par défaut `.dsh-workspace-index/index.json`, modifiable via `indexPath`.
- **Limites** : Index de sous-chaînes et non moteur de recherche plein texte (sans racinisation, tokenisation, modèle de classement ni filtrage de permissions) ; indexe uniquement le texte fourni par l'appelant sans jamais parcourir le système de fichiers, lire de fichiers, suivre les liens symboliques, exclure les secrets ni surveiller les modifications ; reconstruisez après chaque changement (les grands espaces génèrent des fichiers JSON volumineux).

## Documentation et licence

- Détails techniques : `docs/DETAIL.md`
- Fiches marché : `docs/MARKET-zh.md`, `docs/MARKET-en.md`, `docs/SCREENSHOT-STORYBOARD.md`
- Licence : Apache-2.0
