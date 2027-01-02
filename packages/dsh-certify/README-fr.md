# dsh-certify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Grille d'évaluation statique d'empaquetage de plugins pour DeepSeek Harness.** Évalue un répertoire local de plugin selon 7 contrôles pondérés et retourne un score 0–100, une note (A≥90, B≥80, C≥70, D≥60, F<60) et les constats. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-certify
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-certify
```

Évaluer un plugin local dans la conversation :

> Utilise `certify_plugin` sur `./packages/dsh-8d` et affiche le détail pondéré, la note et les constats.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-certify
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `certify_plugin` | Évaluer l'empaquetage statique d'un plugin | Accepte `pluginDir` ; retourne score 0–100, note (A–F), 7 contrôles et `findings` |

## Notation et limites

- **7 contrôles pondérés (100 points)** : `package.json` (25), `README` (15), `LICENSE` (10), tests (15), icône (10), `locale` (10) et `cordis.patch.yml` (15).
- **Notes** : A (≥90), B (≥80), C (≥70), D (≥60), F (<60).
- **Portée** : **grille statique d'empaquetage** uniquement — n'exécute aucun code, ne suit pas les liens symboliques et **ne remplace pas** un audit de sécurité.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans état et lecture seule, sans réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
