# dsh-check-engine

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Moteur déclaratif de packs de règles pour DeepSeek Harness.** Contrôle des textes ou objets JSON avec les packs intégrés (`tender`, `ehs`) ou personnalisés `*.json`, avec constats structurés et sortie SARIF 2.1.0 optionnelle. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-check-engine
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-check-engine
```

Exécuter un pack dans la conversation :

> Appelle `check_packs` pour lister les packs disponibles, puis `check_run` avec `tender` et `format: "sarif"` sur le brouillon d'appel d'offres.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-check-engine
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `check_run` | Exécuter un pack sur texte ou JSON | Accepte `packId` / `packPath`, `text` / `data`, `format: "sarif"` optionnel ; retourne constats ou SARIF 2.1.0 |
| `check_packs` | Lister les packs intégrés et locaux | Liste `tender`, `ehs` et les packs `*.json` locaux |

## Modes de règles et limites

- **Règles texte** : prend en charge `required`, `forbidden` et `extract`.
- **Règles de champs JSON** : prend en charge `required`, `min`, `max`, `equals` et `pattern`.
- **Portée** : **indices destinés à une revue humaine** uniquement — ne remplace pas un avis juridique, une validation EHS ou une certification officielle.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans état et lecture seule, sans réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
