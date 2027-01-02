# dsh-approval-rules

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Moteur déclaratif de règles d'approbation pour DeepSeek Harness.** Évalue les appels d'outils selon `.dsh-approval/rules.json` avec priorité **deny > ask > allow** (`ask` par défaut). Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-approval-rules
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-approval-rules
```

Évaluer une règle dans la conversation :

> Utilise `approval_evaluate` pour évaluer `wire_transfer` avec un risque `high` et un montant `25000`, et affiche les règles correspondantes.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-approval-rules
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `approval_evaluate` | Évaluer la décision d'approbation | Accepte `{ tool, risk, amount }` ; retourne la décision (`deny > ask > allow`) et les règles correspondantes |
| `approval_rules` | Inspecter les règles actives | Lit et retourne toutes les règles de `.dsh-approval/rules.json` |

## Sémantique des règles et limites

- **Priorité et défaut** : applique strictement `deny > ask > allow` en cas de correspondances multiples ; retourne `ask` par défaut ou si `.dsh-approval/rules.json` est absent.
- **Filtres (ET logique)** : prend en charge `tool` (glob ancré `*` / `?`), `risk` (risque minimal) et `amountOver` (borne inférieure stricte).
- **Portée** : moteur **consultatif** uniquement — lecture seule de `.dsh-approval/rules.json`, sans interception ni blocage forcé côté hôte.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, lecture seule, sans réseau, déclare uniquement `tools:register`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
