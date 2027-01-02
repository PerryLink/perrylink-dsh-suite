# dsh-contract-obligation

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin d'extraction d'obligations contractuelles et de registre local d'échéances pour DeepSeek Harness.** Extrait les clauses portant une obligation ou un délai, identifie la partie responsable, normalise les dates en `dueAt` et suit les échéances dans un registre JSON local. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-contract-obligation
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-contract-obligation
```

Exemple en conversation :

> Utilise `obligation_extract` sur `./contracts/vendor.txt`, puis `obligation_ledger` (`add` et `due`) pour enregistrer les obligations et lister les échéances sous 14 jours.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-contract-obligation
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `obligation_extract` | Extraction en lecture seule des clauses et délais | Entrée `text` ou `textPath` ; renvoie `party`, `obligation`, `deadline`, `clause` et `line` (base 1) |
| `obligation_ledger` | Gère le registre JSON local et interroge les échéances | Entrées `action` (`add`/`list`/`due`) et optionnel `ledgerPath` ; `add` déduplique ; `due` renvoie les éléments ouverts dans `days` (`14` par défaut, retards inclus) triés par `daysLeft` |

## Règles, état et limites

- **Extraction et état** : Détecte les formulations d'obligation chinois/anglais et les dates relatives/absolues ; enregistre par défaut dans `.dsh-contract/ledger.json` (créé au premier `add`, surchargeable via `ledgerPath`).
- **Limites heuristiques** : Les regex peuvent manquer des formulations paraphrasées ; l'attribution choisit la première partie citée et les jours ouvrés sont comptés en jours calendaires.
- **Périmètre** : `due` filtre uniquement à la lecture (sans notification). Pas de PDF/DOCX/OCR ni de validation de signature ; **ne constitue pas** un conseil juridique.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, aucun appel réseau ; déclare `tools:register`, `fs:read` et `fs:write`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
