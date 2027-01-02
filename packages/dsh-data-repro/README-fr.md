# dsh-data-repro

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de manifeste de reproductibilité données/code pour DeepSeek Harness.** Fige les entrées d'une analyse avec empreintes SHA-256 par fichier, métadonnées d'environnement et commandes, puis signale toute dérive : fichiers manquants, modifiés ou ajoutés. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-data-repro
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-data-repro
```

Exemple en conversation :

> Utilise `repro_pack` sur `./analysis` pour créer un manifeste SHA-256, puis `repro_check` avant publication pour détecter les fichiers manquants, modifiés ou en trop.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-data-repro
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `repro_pack` | Crée un manifeste haché SHA-256 d'un dossier ou d'une liste | Entrées `dir` (ou `files`), chemin et rapport optionnels ; écrit `{ files, env, commands }` avec SHA-256 par fichier et rapport Markdown optionnel |
| `repro_check` | Compare un manifeste au dossier courant | Entrée `manifestPath` ou `manifest` en ligne ; renvoie `missing`, `changed`, `extra` et un booléen `ok` strict |

## Manifeste, état et limites

- **Chemins et exclusions** : Chemins relatifs triés avec `/` ; ignore `.git`, `node_modules` et `.dsh-*`, s'arrête à `maxFiles` (`5000`) en indiquant `truncated`.
- **Fichier d'état** : `.dsh-repro/manifest.json` par défaut (paramétrable).
- **Périmètre** : Contrôle d'intégrité des entrées uniquement — **ne constitue pas** une preuve complète de reproductibilité ; ne capture ni paquets OS, ni conteneurs, ni snapshots BDD ni graines aléatoires et n'exécute jamais de commandes ; `extra` est strict.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
