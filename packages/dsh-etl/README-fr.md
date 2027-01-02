# dsh-etl

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin déclaratif de planification ETL, registre d'exécutions et lignage pour DeepSeek Harness.** Valide et trie topologiquement les graphes ETL, consigne les exécutions en JSONL local et inspecte nœuds et arêtes de lignage sans déplacer de données réelles. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-etl
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-etl
```

Exemple en conversation :

> Utilise `etl_plan` sur `.dsh-etl/pipelines.json`, `etl_lineage` pour inspecter le lignage ou `etl_run` pour journaliser une exécution.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-etl
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `etl_plan` | Normalise, trie topologiquement et détecte les cycles | Entrée en ligne ou `.dsh-etl/pipelines.json` (`pipelineId` optionnel) ; renvoie l'ordre et les erreurs de dépendance |
| `etl_run` | Exécute avec gestionnaire no-op et consigne le run | Pipeline et optionnel `dryRun` ; ajoute dans `.dsh-etl/runs.jsonl` sauf `dryRun: true` |
| `etl_lineage` | Renvoie les nœuds et arêtes de dépendance/lignage | Nœuds, dépendances explicites et arêtes sortie-vers-entrée |

## Fichiers d'état et limites

- **Fichiers par défaut** : `.dsh-etl/pipelines.json` et `.dsh-etl/runs.jsonl`.
- **Planificateur, pas moteur d'exécution** : **Ne** lit, ne transforme ni n'écrit de jeux de données, ne se connecte à aucun entrepôt et ne gère ni planification ni parallélisme.
- **Périmètre** : `etl_run` utilise un gestionnaire no-op qui marque les étapes réussies ; les chemins sont des chaînes opaques.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
