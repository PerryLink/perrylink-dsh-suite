# dsh-audit-workpaper

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de dossiers de travail d'audit pour DeepSeek Harness.** Enregistre comptes, échantillons, preuves et conclusions, vérifie complétude, renvois croisés et couverture de matérialité (`material` / `materiality`), puis exporte en Markdown ou CSV. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-audit-workpaper
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-audit-workpaper
```

Créer et vérifier un dossier de travail :

> Utilise `workpaper_create` pour créer un dossier clients avec échantillons et preuves, puis `workpaper_check` pour vérifier les renvois croisés et la couverture de matérialité.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-audit-workpaper
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `workpaper_create` | Créer ou enregistrer un dossier | Stocke comptes, échantillons, preuves et conclusions localement |
| `workpaper_check` | Vérifier complétude et couverture | Contrôle champs requis, renvois croisés et couverture `material` / `materiality` |
| `workpaper_export` | Exporter les dossiers | Écrit des fichiers Markdown ou CSV dans `.dsh-audit-wp/exports/` |

## Stockage et limites

- **Persistance locale** : dossiers dans `.dsh-audit-wp/workpapers.json`, exports dans `.dsh-audit-wp/exports/`.
- **Contrôles structurés** : signale champs manquants, références de preuves orphelines et couverture insuffisante.
- **Portée** : aide-mémoire structuré uniquement — **ne constitue pas** une opinion d'audit ; stockage JSON local sans verrou fichier.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans réseau ; déclare `tools:register`, `fs:read` et `fs:write` pour `.dsh-audit-wp/`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
