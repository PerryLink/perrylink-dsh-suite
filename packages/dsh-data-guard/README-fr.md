# dsh-data-guard

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de détection et d'anonymisation de données sensibles pour DeepSeek Harness.** Repère téléphones, e-mails, pièces d'identité, cartes bancaires et clés API dans un texte et les remplace par `[REDACTED:TYPE]` avant stockage ou partage. Détection locale par regex ; rien ne quitte la machine. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-data-guard
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-data-guard
```

Exemple en conversation :

> Utilise `data_scan` sur `./notes/export.txt` pour détecter les données sensibles, puis `data_redact` pour obtenir le texte masqué.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-data-guard
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `data_scan` | Détecte les identifiants sensibles dans un texte | Entrée `text` ou `textPath` ; renvoie `{ type, severity, start, end, match }`, compteurs par type/sévérité et sévérité maximale |
| `data_redact` | Remplace les détections par `[REDACTED:TYPE]` | Entrée `text` ou `textPath` ; renvoie le texte masqué et le nombre de remplacements |

## Règles, configuration et limites

- **Règles intégrées** : `phone`, `email`, `id_card`, `api_key`, `bank_card` (`id_card`/`api_key` critical, `phone`/`bank_card` high, `email` medium) ; les chevauchements suivent l'ordre des règles (`id_card` prime sur `bank_card`).
- **Règles personnalisées** : `.dsh-dataguard/rules.json` (lecture seule) remplace le pack intégré s'il existe ; ajoute toujours `g` en conservant `i`/`m`/`s`/`u` et ignore les règles invalides ; n'écrit aucun fichier.
- **Périmètre** : Garde heuristique par regex, pas un système de classification. Aucune vérification Luhn/somme de contrôle, aucun scan d'images/PDF/tableurs ni interception automatique ; vérifiez les résultats avant usage conforme.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
