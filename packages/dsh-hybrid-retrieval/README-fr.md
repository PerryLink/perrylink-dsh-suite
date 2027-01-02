# dsh-hybrid-retrieval

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Indexeur et moteur de recherche lexical local pour DSH utilisant un score de type BM25, l'indexation CJK caractères+bigrammes, un boost de titre 2× et un filtrage par tags.

> **Avis de non-affiliation** : `dsh-hybrid-retrieval` est un plugin communautaire maintenu indépendamment par PerryLink, sans affiliation ni approbation officielle du projet DSH.

## Fonctionnalités clés

- **Construction complète d'index (`retrieval_index`)** : construit et persiste un index JSON depuis `docsPath` ou `docs` en ligne (tableau JSON, `{ "docs": [...] }`, objet unique ou JSONL), renvoyant chemin, nombre de documents, nombre de termes, longueur moyenne et compteurs d'ignorés/doublons.
- **Recherche lexicale et explication (`retrieval_query`)** : interroge un `indexPath` persisté ou indexe `docsPath` en mémoire ; renvoie `total`, `limit` et les résultats classés (`id`, `title`, `tags`, `score`, `snippet`, `matchedTerms`, `explain: true` optionnel).
- **Score BM25 et support CJK** : indexe les séquences CJK en caractères et bigrammes adjacents sans segmenteur externe ; les titres comptent 2× ; le filtrage de tags est insensible à la casse (`tagMode` : `any` par défaut ou `all`).
- **État JSON en clair** : enregistre les documents normalisés et fréquences dans `.dsh-hybrid-retrieval/index.json` (JSON non chiffré) avec `.dsh-hybrid-retrieval/docs.json`.

## Installation

```bash
dsh plugin --profile <name> add dsh-hybrid-retrieval
```

Depuis le chemin local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-hybrid-retrieval
```

## Outils et fichiers d'état

- **`retrieval_index`** : reconstruit l'index complet à chaque appel et met à jour `.dsh-hybrid-retrieval/index.json`.
- **`retrieval_query`** : exécute une recherche lexicale classée ; une requête vide ne renvoie rien et les scores ne sont comparables qu'au sein d'une même requête.

## Prérequis et permissions

- **DSH** : `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Version du paquet** : `0.1.3`
- **Permissions** : `tools:register`, `fs:read`, `fs:write`

## Limites et licence

Recherche lexicale uniquement : aucun embedding, vecteur, racinisation, synonyme ni reranker ; l'index persisté est un fichier JSON en clair non chiffré. Licence Apache-2.0.
