# dsh-run-diff

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Comparaison agrégée en lecture seule entre deux exécutions DSH : étapes, tokens, durée, outils utilisés et échecs. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.2`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Après une modification de prompt, un changement de modèle ou une évolution d'outils, comparer manuellement deux traces brutes rend difficile l'évaluation des écarts en étapes, tokens, durée et erreurs. `dsh-run-diff` compare deux exécutions en lecture seule (tableaux en ligne, `{ events }`, JSON ou JSONL) et renvoie les deltas agrégés ainsi que `topChanges` triés par variation absolue.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `diff_runs` | Compare les métriques agrégées, la répartition des outils et les échecs entre deux exécutions | Accepte `a`/`aPath` et `b`/`bPath` (par défaut `.dsh-run-diff/a.json` et `.dsh-run-diff/b.json`) ; retourne les deltas `steps`, `tokensIn`, `tokensOut`, `durationMs`, `tools.{added,removed,changed,unchanged}`, `failures.{added,removed,changed}` et `topChanges` triés par delta absolu |

Tolérance aux erreurs : les lignes JSONL illisibles sont comptées dans `malformed` sans interrompre le diff ; les valeurs négatives ou non numériques comptent pour `0`.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-run-diff
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-run-diff
```

## Démarrage rapide et configuration

1. **Fichiers par défaut** : placez les traces de référence et candidate dans `.dsh-run-diff/a.json` et `.dsh-run-diff/b.json`, puis appelez `diff_runs`.
2. **Entrées personnalisées** : passez `a`/`aPath` et `b`/`bPath` en JSON, JSONL, tableau ou `{ events }` pour examiner les deltas et `topChanges`.

Strictement en lecture seule, sans configuration globale ni écriture sur disque.

## Limites, sécurité et documentation

- **Statistiques agrégées uniquement** : ne relance ni ne reprend les traces, n'apparie pas les événements par ID, n'aligne pas les horodatages, ne compare pas le texte des prompts/sorties, n'attribue pas les tokens par outil et ne rend pas de verdict de régression.
- **Zéro écriture** : lit uniquement les entrées fournies sans modifier les traces ni écrire d'état.
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
