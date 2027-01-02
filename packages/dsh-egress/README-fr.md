# dsh-egress

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de politique de sortie par domaine et méthode HTTP avec audit JSONL pour DeepSeek Harness.** Évalue une URL et une méthode HTTP selon la politique de l'espace de travail (`allow | deny | ask`) et journalise la décision en JSONL. Outil de décision de politique, pas un proxy réseau. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-egress
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-egress
```

Exemple en conversation :

> Utilise `egress_check` pour évaluer une URL et une méthode selon `.dsh-egress/policy.json`, puis `egress_audit` pour résumer les décisions récentes.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-egress
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `egress_check` | Évalue `{ url, method }` selon la politique | Entrées `{ url, method }` et optionnel `dryRun` ; renvoie `allow`/`deny`/`ask`, règles correspondantes et ajoute une entrée d'audit hors `dryRun` |
| `egress_audit` | Résume le journal d'audit local | Lit `.dsh-egress/audit.jsonl` ; renvoie les comptes par action, principaux hôtes, méthodes et décisions récentes |

## Politique, état et limites

- **Priorité** : `deny` > `ask` > `allow` > `default` ; `*.example.org` correspond à `example.org` et à tout sous-domaine.
- **Fichiers d'état** : `.dsh-egress/policy.json` et `.dsh-egress/audit.jsonl`.
- **Périmètre** : **N'intercepte pas** les sous-processus shell, le DNS ni les requêtes aux fournisseurs de modèles ; l'agent ou un wrapper doit appeler `egress_check` avant toute requête.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
