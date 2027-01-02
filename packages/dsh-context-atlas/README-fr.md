# dsh-context-atlas

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin de cartographie de contexte pour DeepSeek Harness.** Analyse une transcription pour mesurer les tokens par rôle et section Markdown, les paragraphes dupliqués et les événements de compaction, puis renvoie un rapport en lecture seule avec recommandations sans modifier la transcription. Plugin communautaire indépendant ; **non affilié à DeepSeek**.

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-context-atlas
# Ou installer depuis un dossier local
dsh plugin --profile <name> add ./packages/dsh-context-atlas
```

Exemple en conversation :

> Utilise `context_atlas` sur `./data/transcript.json` (`top: 10`) pour afficher la répartition des tokens, les doublons et les événements de compaction.

Désinstaller :

```bash
dsh plugin --profile <name> remove dsh-context-atlas
```

## Outils enregistrés

| Outil | Rôle | Entrées / Sorties clés |
| --- | --- | --- |
| `context_atlas` | Cartographie tokens, doublons et compactions | Entrée `transcript` ou `transcriptPath` et optionnel `top` (`10`) ; renvoie `totalChars`, `totalTokens` (`ceil(chars / 4)`), `byRole`, `bySection`, `duplicates` (top 5), `compactionEvents` et au moins 3 `recommendations` |

## Règles et limites

- **Entrée souple** : `messages[].content` accepte chaîne, nombre ou tableau de blocs ; repère les événements contenant `compact`, `summar`, `truncat`, `prune`, `compress` ou `condens`.
- **Limites heuristiques** : Le comptage `chars / 4` est une estimation (pas un tokenizer modèle) pouvant diverger sur du texte CJK ou du code ; les sections suivent les titres Markdown et les doublons comparent des répétitions exactes d'au moins 40 caractères normalisés.
- **Lecture seule** : Ne compacte ni ne réécrit jamais la transcription.

## Compatibilité et sécurité

- **Hôte et runtime** : DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` (vérifié sur `0.4.0-rc.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Architecture et permissions** : Host-only, sans état, lecture seule, aucun appel réseau ; déclare uniquement `tools:register`.
- **Documentation** : Voir [`docs/DETAIL.md`](docs/DETAIL.md) et [`docs/MARKET-en.md`](docs/MARKET-en.md).

## Développement et licence

```bash
pnpm test
```

Licence : Apache-2.0. Voir [`LICENSE`](LICENSE).
