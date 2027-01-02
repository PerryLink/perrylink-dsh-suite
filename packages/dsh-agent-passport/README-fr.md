# dsh-agent-passport

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Registre d'identités par agent et journal d'audit d'autorisation pour DeepSeek Harness.** Enregistre les portées, listes d'outils autorisés (`*` et jokers comme `db_*`) et dates d'expiration, avec journalisation JSONL. Plugin communautaire indépendant — **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-agent-passport
# ou installer depuis un clone local
dsh plugin --profile <name> add ./packages/dsh-agent-passport
```

Enregistrer et contrôler une identité :

> Utilise `identity_bind` pour lier `analyst-bot` avec une portée en lecture seule et la liste `db_*`, puis appelle `identity_check` pour `db_query`.

Désinstaller le plugin :

```bash
dsh plugin --profile <name> remove dsh-agent-passport
```

## Outils enregistrés

| Outil | Rôle | Entrée / Sortie principale |
| --- | --- | --- |
| `identity_bind` | Enregistrer ou mettre à jour une identité | Associe ID d'agent, portées, liste autorisée (`*`, `db_*`) et expiration |
| `identity_check` | Vérifier l'autorisation d'un appel | Retourne `allow` / `deny` / `expired` et ajoute une ligne d'audit |
| `identity_list` | Lister les identités enregistrées | Retourne la liste des agents et leur statut |

## Fichiers d'état et limites

- **Persistance locale** : registre dans `.dsh-identity/registry.json`, journal d'audit dans `.dsh-identity/audit.jsonl`.
- **Jokers** : prend en charge `*` et les motifs préfixe/suffixe (`db_*`), avec bascule automatique vers `expired` après expiration.
- **Portée** : contrôle uniquement **consultatif** — sans chiffrement, signature cryptographique ni chaînage de hachages ; dépend de l'horloge locale.

## Compatibilité et limites de sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et capacités** : Host-only pur, sans réseau ; déclare `tools:register`, `fs:read` et `fs:write` pour `.dsh-identity/`.
- **Documentation** : voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
