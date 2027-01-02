# dsh-citation-graph

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Constructeur local de graphes de citations et détecteur de lacunes bibliographiques pour DeepSeek Harness.** Calcule degrés entrants/sortants et composantes connexes non orientées, et repère références `required` manquantes, liens cassés, travaux isolés, entrées sans année et trous chronologiques. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-citation-graph
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-citation-graph
```

Analyser une bibliographie locale :

> Lance `citation_graph` sur `.dsh-citation-graph/refs.json`, puis `citation_gaps` pour lister les références cassées, travaux isolés et écarts d'années.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-citation-graph
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `citation_graph` | Construire le réseau local de citations | Retourne nœuds, arêtes, degrés in/out, composantes connexes et IDs manquants |
| `citation_gaps` | Repérer les lacunes de l'état de l'art | Signale `required` manquants, références cassées, isolées, sans date et écarts d'années |

## Fichier de données et limites

- **Jeu de données local** : lit `.dsh-citation-graph/refs.json` par défaut.
- **Analyse hors ligne déterministe** : parcours de graphe local et vérifications reproductibles.
- **Portée** : aucune requête DOI / arXiv / Crossref / OpenAlex, ni déduplication ni PageRank.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
