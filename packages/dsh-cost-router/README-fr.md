# dsh-cost-router

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de routage de modèles par coût et de suivi des dépenses pour DeepSeek Harness.** Choisit le modèle recommandé selon une politique prix/qualité et le budget restant, puis journalise le coût estimé en JSONL. N'appelle aucun modèle, ne lit aucun identifiant et ne modifie aucun profil. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-cost-router
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-cost-router
```

Exemple en conversation :

> Utilise `route_model` avec `complexity: "high"` et le budget restant, puis appelle `cost_record` pour consigner le coût estimé.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-cost-router
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `route_model` | Sélectionne un modèle selon qualité et budget restant | Entrées `tokensIn`, `tokensOut`, `complexity` (`low`/`medium`/`high` → 2/3/4 ou 1–5), `budgetLeft`, optionnel `policyPath` ; renvoie `model`, `estimatedCost`, `reason` et `alternatives` |
| `cost_record` | Estime le coût et ajoute une ligne JSONL | Entrées `model`, `tokensIn`, `tokensOut`, optionnels `recordsPath`/`policyPath` ; tarif pour 1 000 tokens (modèle inconnu noté à `0` et non tarifé) |

## Politique, état et limites

- **Priorité de routage** : Modèle le moins cher atteignant la qualité dans le budget ; sinon meilleure qualité abordable ; sinon modèle le moins cher avec motif de dépassement ; liste vide → `default` au coût `0`.
- **Fichiers d'état** : `.dsh-cost/policy.json` (absent = politique vide) et `.dsh-cost/records.jsonl` (ajout uniquement), surchargeables par appel. Aucune conversion de devise.
- **Périmètre** : Tarifs et scores sont des heuristiques locales, non des tarifs en direct. Aucun blocage côté fournisseur, aucune interception d'appels ni déduction automatique de `budgetLeft`.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
