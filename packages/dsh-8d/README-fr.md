# dsh-8d

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Vérificateur de complétude de rapports 8D / CAPA pour DeepSeek Harness.** Contrôle les disciplines D1–D8 et leurs éléments clés, et retourne l'état par étape, `findings`, un score `summary` (0–100) et `ready`. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-8d
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-8d
```

Lancer un contrôle dans la conversation :

> Utilise `eightd_check` pour vérifier si `./reports/8d-2026-04.md` couvre toutes les disciplines D1–D8 et liste les éléments manquants.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-8d
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `eightd_check` | Vérifier la complétude d'un rapport 8D / CAPA | Accepte `input` / `inputPath` / `text` / `textPath` ; retourne statut D1–D8, `findings`, score `summary` (0–100) et `ready` |
| `eightd_template` | Générer un modèle standard 8D / CAPA | Retourne un squelette structuré couvrant les sections D1–D8 |

## Règles et portée

- **Couverture D1–D8 étape par étape** : vérifie D1 (équipe), D2 (problème), D3 (confinement), D4 (cause racine), D5 (actions correctives permanentes), D6 (mise en œuvre et vérification), D7 (prévention) et D8 (clôture).
- **Correspondance lexicale déterministe** : contrôles hors ligne reproductibles par mots-clés pour une pré-revue rapide.
- **Portée** : pré-contrôle de complétude uniquement — **ne remplace pas** un avis d'audit qualité, une certification IATF 16949 ou un formulaire CAPA médical réglementé.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans état, sans requête réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
