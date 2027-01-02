# dsh-run-replay

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Transforme les traces d'agents en plans de régression rejouables et compare les exécutions réelles aux hashes SHA-256 attendus. Plugin communautaire tiers de PerryLink ; non affilié au projet officiel DSH.

- **Version** : `0.1.3`
- **Compatibilité** : DSH `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`
- **Capacités** : `tools:register`, `fs:read`, `fs:write`
- **Licence** : Apache-2.0

## Pourquoi ce plugin

Tester la non-régression d'une chaîne d'outils d'agent implique d'extraire un plan stable des appels passés et de vérifier si une nouvelle exécution conserve l'ordre et les sorties. `dsh-run-replay` génère des hashes SHA-256 canoniques et signale les étapes manquantes, désordonnées, divergentes ou inattendues.

## Capacités et outils

| Outil | Objectif | Entrées et sorties clés |
| --- | --- | --- |
| `replay_plan` | Construit un plan d'étapes d'outils depuis une trace | Accepte `tracePath` ou `events` en ligne ; génère `tool`, `eventIndex`, `ts`, `args` (`keys`/`chars`/`preview`/`hash`) et `expected` (`status`/`resultHash`/`errorHash`) ; écrit `.dsh-run-replay/plan.json` sauf si `dryRun: true` |
| `replay_diff` | Compare un plan aux appels/événements réels | Accepte `planPath`/`plan` et `actualPath`/`actual` ; retourne `ok`, compteurs et listes `missing`, `order`, `mismatch`, `unexpected` (signale `missing-result` si le résultat réel manque) |

Accepte tableaux JSON, `{ events }`, événement unique ou JSONL ; compte et ignore les entrées malformées ; calcule le SHA-256 sur un JSON trié par clés.

## Installation et configuration

```bash
dsh plugin --profile <name> add dsh-run-replay
```

Ou installez depuis le répertoire local du monorepo :

```bash
dsh plugin --profile <name> add ./packages/dsh-run-replay
```

## Démarrage rapide et configuration

1. **Créer le plan** : placez la trace de référence dans `.dsh-run-replay/trace.jsonl` (ou passez `tracePath`/`events`) et appelez `replay_plan`.
2. **Comparer l'exécution** : exécutez vos outils, enregistrez dans `.dsh-run-replay/actual.json` (ou passez `actualPath`/`actual`) et lancez `replay_diff`.

Fichiers par défaut : `.dsh-run-replay/trace.jsonl`, `.dsh-run-replay/plan.json`, `.dsh-run-replay/actual.json`.

## Limites, sécurité et documentation

- **Ne réexécute pas les outils** : construit et vérifie le plan uniquement ; l'exécution revient à l'appelant. Ne capture pas les variables d'environnement et ne prouve pas l'idempotence réseau/BDD.
- **Limites du hash structurel** : ne conserve qu'un résumé des arguments et distingue les types JSON (`1` vs `"1"`).
- **Documentation complémentaire** : voir [docs/DETAIL.md](docs/DETAIL.md), [docs/MARKET-zh.md](docs/MARKET-zh.md), [docs/MARKET-en.md](docs/MARKET-en.md) et [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md).
