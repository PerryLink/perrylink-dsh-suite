# dsh-run-trace

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Résumé en lecture seule des traces d'exécution d'agents et classification des échecs pour DSH. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.2`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Analyser une longue trace ligne par ligne masque vite les outils les plus lents, les pics de tokens et les causes d'erreur récurrentes. `dsh-run-trace` lit les fichiers de trace ou événements en ligne en lecture seule pour synthétiser les totaux, identifier les cinq outils les plus lents et classer les échecs par catégorie.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `trace_summarize` | Synthétise durée, tokens, appels d'outils et statuts | Accepte `tracePath` ou `events` en ligne et `limit` optionnel (N derniers événements) ; retourne `total`, `durationMs`, `tokensIn`, `tokensOut`, `toolCalls`, `failures`, `byStatus` et les 5 `slowestTools` |
| `trace_failures` | Liste les événements en échec avec catégorie et compteurs | Accepte `tracePath` ou `events` en ligne et `limit` optionnel (par défaut `20`) ; attribue `category` (`timeout`, `permission`, `tool`, `model`, `context` ou `unknown`) et retourne `byCategory` |

Accepte tableaux JSON, `{ events }`, événement unique ou JSONL ; les entrées invalides sont comptées dans `malformed` et ignorées.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-run-trace
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-run-trace
```

## Démarrage rapide et configuration

1. **Résumer une trace** : placez la trace dans `.dsh-run-trace/trace.jsonl` (ou passez `tracePath`/`events`) et appelez `trace_summarize`.
2. **Trier les échecs** : appelez `trace_failures` pour consulter la répartition `timeout`, `permission`, `tool`, `model`, `context` ou `unknown`.

Chemin de lecture par défaut `.dsh-run-trace/trace.jsonl` (surchargeable) ; aucune écriture sur disque.

## Limites, sécurité et documentation

- **Tri par mots-clés** : la classification sert d'indice de triage initial et non d'analyse complète de cause racine.
- **Lecture seule** : ne collecte pas de traces, ne corrèle pas les spans parent/enfant et ne lit pas la facturation fournisseur.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
